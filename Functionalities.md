# Stepwise — Functionalities

This document lists the functionalities of the Stepwise system, grouped by user role and by each learner (child) profile in the demo setup.

## System-wide functionalities

- **Role-based access (RBAC):** Admin, Teacher and Student roles are enforced on the server for every protected API route.
- **Authentication:** Email/password sign-in with JWT; deactivated accounts cannot sign in.
- **Activity-based learning:** Activities are broken into ordered visual steps with title, instruction and image; optional audio URL with browser speech-synthesis fallback.
- **Session tracking:** Each completed practice records per-step `completed`, `assistanceType`, `attempts`, `timeTaken` and `helpRequests`, plus environment (`school` / `home`), duration, observations and performance.
- **Performance categories:** `independent`, `some_assistance`, `continuous_assistance`, `not_completed` (derived from step results).
- **Rule-based adaptive engine:** Suggests difficult-step practice, revision, next harder activity, or home/school-gap observation based on recorded sessions. No ML/LLM.
- **Teacher review gate:** Recommendations stay pending until a teacher/admin approves or dismisses them; safe recommendations may create an assignment when approved.
- **Analytics:** Per-learner trend, performance categories, environment comparison, difficult steps, weekly progress and recent sessions.
- **Accessibility:** Keyboard-operable controls, visible focus rings, ARIA labels, reduced-motion support, large touch targets, tablet-friendly student layout.

## Functionalities by user (role)

### Admin (`admin@stepwise.app` / Dev Malhotra)
- Sign in to the administrator overview.
- View platform stats: teachers, learners, activities, sessions, home reports, pending suggestions.
- View all users and all learner profiles.
- Create teacher accounts.
- Deactivate/reactivate user accounts (cannot deactivate own account).
- Reset any user's password.
- Full teacher access across all learners:
  - View/create/edit/delete activities.
  - View all students and student details; create students and assign them to a teacher; edit learner profiles and reassign learners.
  - Assign activities to any learner.
  - View all home reports and reply as teacher feedback.
  - View and review (approve/dismiss) recommendations.
  - View learner analytics.

### Teacher (`teacher@stepwise.app` / Ananya Rao)
- Sign in to the teacher dashboard.
- View dashboard stats: total students, active assignments, completed activities, learners needing practice, pending home reports, pending recommendations.
- View recent sessions and recent home reports.
- Create student accounts (learner gets own login and student profile).
- View and edit own students' profiles (name, email, age, learning preferences).
- Create, edit and delete own activities (title, description, category, difficulty, cover image, estimated minutes, ordered steps).
- Assign activities to own students.
- View home reports submitted by own students and send written feedback replies.
- View recommendation queue for own students; approve or dismiss suggestions.
- View per-student analytics (trend, categories, environments, difficult steps, weekly, recent sessions).

### Student (learner login)
- Sign in to personal learning space.
- View assigned activities split into "Ready to practise" and "Completed".
- Open an activity and complete it step by step (school practice session).
- Use help controls during a step (help request is recorded); mark steps done.
- Hear step instruction via browser speech (or audio URL when provided).
- Submit a completed school learning session with step results.
- Record home practice: choose an assigned activity, select outcome, mark completed steps/support used, add optional observation, submit report.
- View own recent home-practice reports and teacher replies on the home screen.
- Access only own profile, assignments, sessions and reports.

## Functionalities associated with each child (demo learners)

Both children are assigned to Teacher Ananya Rao and have their own student login.

### Aarav Sharma (`aarav@stepwise.app`, age 8)
- **Profile/preferences:** "Visual instructions first, then one short spoken sentence."
- **Can do as a user:** Everything listed under the Student role (practise assigned activities, record home practice, view teacher replies).
- **Teacher/admin can do for Aarav:** View profile and history, assign activities, review home reports, reply with feedback, review recommendations, view analytics, edit profile/reassign (admin).
- **Demo assignments:** Packing a school bag (completed), Washing hands (assigned), Sorting objects by colour (assigned).
- **Demo learning history:** Includes school sessions across assigned activities and 1 seeded home report (Washing hands, some assistance) recorded from home practice.
- **Typical system use:** Practises daily-living/cognitive routines step by step; home practice can be reported from the same student login for teacher review.

### Meera Iyer (`meera@stepwise.app`, age 10)
- **Profile/preferences:** "Extra processing time and a quiet space to practise."
- **Can do as a user:** Everything listed under the Student role (practise assigned activities, record home practice, view teacher replies).
- **Teacher/admin can do for Meera:** View profile and history, assign activities, review home reports, reply with feedback, review recommendations, view analytics, edit profile/reassign (admin).
- **Demo assignments:** Identifying common objects (assigned), Matching pictures to words (completed), Brushing teeth (completed).
- **Demo learning history:** Includes school sessions and 1 seeded home report (Identifying common objects, continuous assistance) with teacher feedback already present.
- **Typical system use:** Practises communication/cognitive/daily-living activities; home report captures support used and observations so teacher can respond with a carry-over strategy.

## Notes

- Demo accounts (passwords): Admin `Admin123!`, Teacher `Teacher123!`, Students `Student123!`.
- Students only see their own data. Teachers see only students assigned to them. Admins see all data.
- Home reports are submitted by the student account (no separate parent role).
