import assert from "node:assert/strict";

const base = "http://localhost:5099/api";
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));

async function waitForServer() {
  for (let i=0;i<30;i++){
    try { const r = await fetch(base+"/health"); if(r.ok) return; } catch {}
    await sleep(500);
  }
  throw new Error("server not ready");
}

async function req(path, {method="GET", token, body}={}) {
  const r = await fetch(base+path, {
    method,
    headers: {
      ...(body ? {"Content-Type":"application/json"} : {}),
      ...(token ? {Authorization: `Bearer ${token}`} : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: r.status, data };
}

async function login(email,password){
  const r = await req("/auth/login",{method:"POST", body:{email,password}});
  assert.equal(r.status,200,`login failed ${email}: ${JSON.stringify(r.data)}`);
  return r.data;
}

async function main(){
  await waitForServer();
  const admin = await login("admin@stepwise.app","Admin123!");
  const teacherA = await login("teacher@stepwise.app","Teacher123!");
  const aarav = await login("aarav@stepwise.app","Student123!");

  // Admin creates platform activity
  const title = `E2E Platform ${Date.now()}`;
  const create = await req("/activities",{method:"POST", token:admin.token, body:{
    title, description:"e2e", category:"daily-living", difficulty:"easy", estimatedMinutes:5,
    steps:[{title:"s1",instruction:"do it",image:"hands"},{title:"s2",instruction:"do it2",image:"hands"}]
  }});
  assert.equal(create.status,201, JSON.stringify(create.data));
  const activityId = create.data.activity._id;
  console.log("admin created activity", activityId);

  // Existing teacher sees it
  const tList = await req("/activities",{token:teacherA.token});
  assert.equal(tList.status,200);
  assert.ok(tList.data.activities.some(a=>a._id===activityId), "teacher A sees admin activity");
  console.log("existing teacher sees admin activity: PASS");

  // Admin creates new teacher
  const tEmail = `teacher.e2e.${Date.now()}@stepwise.app`;
  const tCreate = await req("/admin/users",{method:"POST", token:admin.token, body:{name:"Teacher C", email:tEmail}});
  assert.equal(tCreate.status,201, JSON.stringify(tCreate.data));
  const tempPw = tCreate.data.temporaryPassword;
  console.log("new teacher created, temp pw received");

  // New teacher login with temp password
  const tLogin1 = await login(tEmail, tempPw);
  assert.equal(tLogin1.user.mustChangePassword, true, "mustChangePassword true");
  const ch = await req("/auth/change-password",{method:"POST", token:tLogin1.token, body:{currentPassword:tempPw, newPassword:"NewPass123!", confirmPassword:"NewPass123!"}});
  assert.equal(ch.status,200, JSON.stringify(ch.data));
  const teacherC = await login(tEmail,"NewPass123!");
  assert.equal(teacherC.user.mustChangePassword,false);

  // New teacher sees admin activity
  const cList = await req("/activities",{token:teacherC.token});
  assert.equal(cList.status,200);
  assert.ok(cList.data.activities.some(a=>a._id===activityId), "new teacher sees admin activity");
  console.log("newly created teacher sees admin activity: PASS");

  // Teacher cannot edit/delete platform activity
  const edit = await req(`/activities/${activityId}`,{method:"PUT", token:teacherA.token, body:{
    title, description:"hack", category:"daily-living", difficulty:"easy", estimatedMinutes:5,
    steps:[{title:"s1",instruction:"do it",image:"hands"}]
  }});
  assert.ok([403,404].includes(edit.status), "teacher edit blocked: "+edit.status);
  const del = await req(`/activities/${activityId}`,{method:"DELETE", token:teacherA.token});
  assert.ok([403,404,409].includes(del.status), "teacher delete blocked: "+del.status);
  console.log("teacher cannot edit/delete platform activity: PASS");

  // Teacher A creates private activity; teacher C cannot see
  const priv = await req("/activities",{method:"POST", token:teacherA.token, body:{
    title:`Private ${Date.now()}`, description:"p", category:"daily-living", difficulty:"easy", estimatedMinutes:5,
    steps:[{title:"s1",instruction:"do it",image:"hands"}]
  }});
  assert.equal(priv.status,201);
  const privId = priv.data.activity._id;
  const cList2 = await req("/activities",{token:teacherC.token});
  assert.ok(!cList2.data.activities.some(a=>a._id===privId), "teacher C cannot see teacher A private");
  console.log("private activity isolation: PASS");

  // Assign platform activity to student (teacher A owns student Aarav)
  // find Aarav profile id
  const students = await req("/students",{token:teacherA.token});
  const aaravProfile = students.data.students.find(s=>(s.email||s.userId?.email)==="aarav@stepwise.app");
  assert.ok(aaravProfile, "aarav found");
  const assign = await req("/assignments",{method:"POST", token:teacherA.token, body:{studentId:aaravProfile._id, activityId}});
  assert.ok([200,201].includes(assign.status), "assign failed: "+JSON.stringify(assign.data));
  console.log("teacher can assign platform activity: PASS");

  // Home report submission by student
  const report = await req("/reports",{method:"POST", token:aarav.token, body:{
    activityId, performance:"independent",
    stepResults:[{stepOrder:0,completed:true,assistanceType:null,attempts:1,timeTaken:0,helpRequests:0},{stepOrder:1,completed:true,assistanceType:null,attempts:1,timeTaken:0,helpRequests:0}],
    attempts:1, duration:120, observations:"e2e note"
  }});
  assert.equal(report.status,201, "report submit failed: "+JSON.stringify(report.data));
  const reportId = report.data.report._id;
  console.log("home report submission persists: PASS");

  // Teacher A replies twice
  const r1 = await req(`/reports/${reportId}/feedback`,{method:"PATCH", token:teacherA.token, body:{message:"Reply one"}});
  assert.equal(r1.status,200, JSON.stringify(r1.data));
  const r2 = await req(`/reports/${reportId}/feedback`,{method:"PATCH", token:teacherA.token, body:{message:"Reply two"}});
  assert.equal(r2.status,200, JSON.stringify(r2.data));
  assert.equal(r2.data.report.replies.length, 2);
  assert.deepEqual(r2.data.report.replies.map(r=>r.message), ["Reply one","Reply two"]);
  console.log("multiple teacher replies persist: PASS");

  // Student sees replies
  const sReports = await req(`/reports/child/${aaravProfile._id}`,{token:aarav.token});
  assert.equal(sReports.status,200);
  const mine = sReports.data.reports.find(r=>r._id===reportId);
  assert.ok(mine);
  assert.equal(mine.replies.length,2);
  console.log("student can view replies: PASS");

  // Newly created teacher C cannot reply to Aarav's report (not assigned to C)
  const bad = await req(`/reports/${reportId}/feedback`,{method:"PATCH", token:teacherC.token, body:{message:"intrude"}});
  assert.equal(bad.status,403, "unauthorized reply should be 403, got "+bad.status);
  console.log("unauthorized teacher reply rejected: PASS");

  // Admin can reply
  const adm = await req(`/reports/${reportId}/feedback`,{method:"PATCH", token:admin.token, body:{message:"Admin note"}});
  assert.equal(adm.status,200, JSON.stringify(adm.data));
  assert.equal(adm.data.report.replies.length,3);
  console.log("admin can participate: PASS");

  // cleanup created records (best effort)
  await req(`/activities/${privId}`,{method:"DELETE", token:teacherA.token});
  // platform activity may be assigned so delete may fail; leave it (small)
  console.log("ALL E2E CHECKS PASSED");
}

main().catch(e=>{ console.error(e); process.exit(1); });



