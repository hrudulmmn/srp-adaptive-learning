import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Activity from '../models/Activity.js';
import Assignment from '../models/Assignment.js';
import HomeReport from '../models/HomeReport.js';
import LearningSession from '../models/LearningSession.js';
import Recommendation from '../models/Recommendation.js';
import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import { refreshRecommendations } from '../services/recommendations.js';

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days, hour = 10) => {
  const date = new Date(Date.now() - days * DAY);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const step = (title, instruction, image) => ({ title, instruction, image });

const activitySeeds = [
  {
    key: 'hands',
    title: 'Washing hands',
    description: 'A calm, six-step routine for clean hands before snacks and meals.',
    category: 'daily-living',
    difficulty: 'easy',
    estimatedMinutes: 4,
    steps: [
      step('Walk to the sink', 'Walk to the sink and stand comfortably.', 'hands'),
      step('Turn on the water', 'Turn on the tap with warm water.', 'hands'),
      step('Add soap', 'Put one pump of soap on your hands.', 'hands'),
      step('Rub your hands', 'Rub your palms and fingers for ten seconds.', 'hands'),
      step('Rinse well', 'Rinse all the soap off under the water.', 'hands'),
      step('Dry your hands', 'Dry your hands with a clean towel.', 'hands'),
    ],
  },
  {
    key: 'teeth',
    title: 'Brushing teeth',
    description: 'A short morning and evening routine with one clear action per step.',
    category: 'daily-living',
    difficulty: 'easy',
    estimatedMinutes: 5,
    steps: [
      step('Pick up your brush', 'Pick up your toothbrush from its holder.', 'teeth'),
      step('Add toothpaste', 'Put a pea-sized amount of toothpaste on the brush.', 'teeth'),
      step('Brush the top row', 'Brush gently in small circles across the top teeth.', 'teeth'),
      step('Brush the bottom row', 'Brush gently in small circles across the bottom teeth.', 'teeth'),
      step('Rinse your mouth', 'Rinse your mouth with water and spit into the sink.', 'teeth'),
      step('Put things away', 'Rinse the brush and put it back in the holder.', 'teeth'),
    ],
  },
  {
    key: 'bag',
    title: 'Packing a school bag',
    description: 'Practise getting the right items into the bag in a steady order.',
    category: 'daily-living',
    difficulty: 'medium',
    estimatedMinutes: 10,
    steps: [
      step('Find your school bag', 'Find your school bag and open it wide.', 'bag'),
      step('Take out your textbook', 'Pick up today’s textbook from your desk.', 'bag'),
      step('Put the textbook inside', 'Place the textbook flat inside the bag.', 'bag'),
      step('Find your pencil case', 'Look for your pencil case and zip it closed.', 'bag'),
      step('Put the pencil case inside', 'Put the pencil case in the front pocket.', 'bag'),
      step('Close the bag', 'Close the zip and place the bag by the door.', 'bag'),
    ],
  },
  {
    key: 'snack',
    title: 'Preparing a simple snack',
    description: 'A more open-ended routine for making a snack and tidying up afterwards.',
    category: 'daily-living',
    difficulty: 'challenging',
    estimatedMinutes: 12,
    steps: [
      step('Choose a snack', 'Choose one snack you would like to prepare.', 'snack'),
      step('Wash your hands', 'Wash your hands before touching the food.', 'hands'),
      step('Get a plate', 'Take one clean plate from the cupboard.', 'snack'),
      step('Prepare the food', 'Open the packet or peel the fruit carefully.', 'snack'),
      step('Put it on the plate', 'Place the snack neatly on the plate.', 'snack'),
      step('Clean up', 'Put the wrapper in the bin and wipe the table.', 'snack'),
    ],
  },
  {
    key: 'sorting',
    title: 'Sorting objects by colour',
    description: 'Move everyday objects into groups by matching their colour.',
    category: 'cognitive',
    difficulty: 'easy',
    estimatedMinutes: 8,
    steps: [
      step('Look at the objects', 'Place all the objects in front of you.', 'sorting'),
      step('Find the red objects', 'Pick up the red objects and put them together.', 'sorting'),
      step('Find the blue objects', 'Pick up the blue objects and put them together.', 'sorting'),
      step('Find the yellow objects', 'Pick up the yellow objects and put them together.', 'sorting'),
      step('Count each group', 'Count how many objects are in each colour group.', 'sorting'),
    ],
  },
  {
    key: 'identify',
    title: 'Identifying common objects',
    description: 'Name familiar objects from around the home and classroom.',
    category: 'communication',
    difficulty: 'easy',
    estimatedMinutes: 6,
    steps: [
      step('Look at the picture', 'Look at the picture on the card.', 'identify'),
      step('Point to the object', 'Point to the object you see in the picture.', 'identify'),
      step('Say its name', 'Say the name of the object clearly.', 'identify'),
      step('Find it in the room', 'Find the same object somewhere in the room.', 'identify'),
      step('Use it in a sentence', 'Say a short sentence using the object’s name.', 'identify'),
    ],
  },
  {
    key: 'sequence',
    title: 'Following a simple sequence',
    description: 'Put daily actions in the right order using picture cards.',
    category: 'cognitive',
    difficulty: 'medium',
    estimatedMinutes: 10,
    steps: [
      step('Lay out the cards', 'Place all the picture cards face up.', 'sequence'),
      step('Find what happens first', 'Choose the card that shows the first action.', 'sequence'),
      step('Add the next card', 'Find the action that happens next and place it beside.', 'sequence'),
      step('Finish the sequence', 'Put the remaining cards in a sensible order.', 'sequence'),
      step('Tell the story', 'Say what happens from the first card to the last.', 'sequence'),
    ],
  },
  {
    key: 'matching',
    title: 'Matching objects',
    description: 'Match identical and related everyday items into pairs.',
    category: 'cognitive',
    difficulty: 'easy',
    estimatedMinutes: 7,
    steps: [
      step('Lay out the cards', 'Place one row of cards in front of you.', 'matching'),
      step('Pick a card', 'Pick up the first card and study the picture.', 'matching'),
      step('Find its pair', 'Find the matching card in the other row.', 'matching'),
      step('Make the pair', 'Place the two matching cards side by side.', 'matching'),
      step('Check your pairs', 'Look at all the pairs and check each one.', 'matching'),
    ],
  },
  {
    key: 'objects',
    title: 'Recognising everyday items',
    description: 'Build familiarity with common items, their names and their uses.',
    category: 'academic',
    difficulty: 'easy',
    estimatedMinutes: 8,
    steps: [
      step('Look at the item', 'Pick one everyday item from the tray.', 'objects'),
      step('Name the item', 'Say the name of the item out loud.', 'objects'),
      step('Say what it is for', 'Say one thing we use the item for.', 'objects'),
      step('Match it to a place', 'Put the item in the room where it belongs.', 'objects'),
      step('Review the items', 'Name each item you worked with today.', 'objects'),
    ],
  },
];

function buildSession({ studentId, activity, environment, completedAt, recordedBy, options = {} }) {
  const stepResults = activity.steps.map((item, index) => {
    const incomplete = (options.incomplete || []).includes(index);
    const assistanceType = incomplete ? null : options.assist?.[index] || null;
    return {
      stepId: item._id,
      stepOrder: item.order,
      title: item.title,
      completed: !incomplete,
      assistanceType,
      attempts: options.attempts || 1,
      timeTaken: Math.round(((activity.estimatedMinutes || 8) * 60) / activity.steps.length),
      helpRequests: options.help?.[index] || 0,
    };
  });

  const stepsCompleted = stepResults.filter((s) => s.completed).length;
  const stepsIndependent = stepResults.filter(
    (s) => s.completed && !s.assistanceType && !(s.helpRequests > 0)
  ).length;
  let performance = options.performance;
  if (!performance) {
    if (stepsCompleted < stepResults.length) performance = 'not_completed';
    else if (stepsIndependent === stepResults.length) performance = 'independent';
    else if (stepsIndependent === 0) performance = 'continuous_assistance';
    else performance = 'some_assistance';
  }

  return {
    studentId,
    activityId: activity._id,
    environment,
    stepResults,
    performance,
    stepsCompleted,
    stepsIndependent,
    attempts: options.attempts || 1,
    duration: options.duration || (activity.estimatedMinutes || 8) * 60,
    observations: options.observations || '',
    recordedBy,
    completedAt,
  };
}

async function run() {
  await connectDB();

  await Promise.all([
    Recommendation.deleteMany({}),
    HomeReport.deleteMany({}),
    LearningSession.deleteMany({}),
    Assignment.deleteMany({}),
    Activity.deleteMany({}),
    StudentProfile.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [teacherPassword, studentPassword, adminPassword] = await Promise.all([
    bcrypt.hash('Teacher123!', 10),
    bcrypt.hash('Student123!', 10),
    bcrypt.hash('Admin123!', 10),
  ]);

  const teacher = await User.create({
    name: 'Ananya Rao',
    email: 'teacher@stepwise.app',
    passwordHash: teacherPassword,
    role: 'teacher',
  });

  await User.create({
    name: 'Dev Malhotra',
    email: 'admin@stepwise.app',
    passwordHash: adminPassword,
    role: 'admin',
  });

  const [aaravUser, meeraUser] = await User.create([
    {
      name: 'Aarav Sharma',
      email: 'aarav@stepwise.app',
      passwordHash: studentPassword,
      role: 'student',
    },
    {
      name: 'Meera Iyer',
      email: 'meera@stepwise.app',
      passwordHash: studentPassword,
      role: 'student',
    },
  ]);

  const aaravProfile = await StudentProfile.create({
    userId: aaravUser._id,
    assignedTeacher: teacher._id,
    age: 8,
    learningPreferences: 'Visual instructions first, then one short spoken sentence.',
  });
  const meeraProfile = await StudentProfile.create({
    userId: meeraUser._id,
    assignedTeacher: teacher._id,
    age: 10,
    learningPreferences: 'Extra processing time and a quiet space to practise.',
  });

  const activities = await Activity.create(
    activitySeeds.map((seed) => ({
      title: seed.title,
      description: seed.description,
      category: seed.category,
      difficulty: seed.difficulty,
      coverImage: seed.key,
      estimatedMinutes: seed.estimatedMinutes,
      createdBy: teacher._id,
      steps: seed.steps.map((item, index) => ({ ...item, order: index, audio: '' })),
    }))
  );
  const activity = (key) => activities[activitySeeds.findIndex((seed) => seed.key === key)];

  const hands = activity('hands');
  const teeth = activity('teeth');
  const bag = activity('bag');
  const sorting = activity('sorting');
  const identify = activity('identify');
  const matching = activity('matching');
  const objects = activity('objects');

  const assignments = await Assignment.create([
    {
      studentId: aaravProfile._id,
      activityId: bag._id,
      assignedBy: teacher._id,
      status: 'completed',
      assignedAt: daysAgo(20),
      completedAt: daysAgo(5),
    },
    {
      studentId: aaravProfile._id,
      activityId: hands._id,
      assignedBy: teacher._id,
      status: 'assigned',
      assignedAt: daysAgo(16),
      completedAt: null,
    },
    {
      studentId: aaravProfile._id,
      activityId: sorting._id,
      assignedBy: teacher._id,
      status: 'assigned',
      assignedAt: daysAgo(16),
      completedAt: null,
    },
    {
      studentId: meeraProfile._id,
      activityId: identify._id,
      assignedBy: teacher._id,
      status: 'assigned',
      assignedAt: daysAgo(22),
      completedAt: null,
    },
    {
      studentId: meeraProfile._id,
      activityId: matching._id,
      assignedBy: teacher._id,
      status: 'completed',
      assignedAt: daysAgo(15),
      completedAt: daysAgo(1),
    },
    {
      studentId: meeraProfile._id,
      activityId: teeth._id,
      assignedBy: teacher._id,
      status: 'completed',
      assignedAt: daysAgo(18),
      completedAt: daysAgo(7),
    },
    {
      studentId: meeraProfile._id,
      activityId: objects._id,
      assignedBy: teacher._id,
      status: 'assigned',
      assignedAt: daysAgo(17),
      completedAt: null,
    },
  ]);

  const sessionSeeds = [
    buildSession({ studentId: aaravProfile._id, activity: bag, environment: 'school', completedAt: daysAgo(18), recordedBy: aaravUser._id }),
    buildSession({ studentId: aaravProfile._id, activity: bag, environment: 'school', completedAt: daysAgo(11), recordedBy: aaravUser._id }),
    buildSession({ studentId: aaravProfile._id, activity: bag, environment: 'school', completedAt: daysAgo(5), recordedBy: aaravUser._id }),
    buildSession({ studentId: aaravProfile._id, activity: hands, environment: 'school', completedAt: daysAgo(15), recordedBy: aaravUser._id }),
    buildSession({
      studentId: aaravProfile._id,
      activity: hands,
      environment: 'school',
      completedAt: daysAgo(9),
      recordedBy: aaravUser._id,
      options: { assist: { 1: 'verbal_prompt' }, observations: 'Needed a spoken reminder to turn on the tap.' },
    }),
    buildSession({
      studentId: aaravProfile._id,
      activity: hands,
      environment: 'school',
      completedAt: daysAgo(3),
      recordedBy: aaravUser._id,
      options: { assist: { 1: 'visual_prompt' } },
    }),
    buildSession({
      studentId: aaravProfile._id,
      activity: hands,
      environment: 'home',
      completedAt: daysAgo(2),
      recordedBy: aaravUser._id,
      options: {
        incomplete: [2, 3, 4],
        assist: { 1: 'physical_assistance' },
        performance: 'not_completed',
        attempts: 2,
        duration: 420,
        observations: 'Aarav washed his hands but stopped after the soap step. We paused and tried again later.',
      },
    }),
    buildSession({ studentId: meeraProfile._id, activity: identify, environment: 'school', completedAt: daysAgo(20), recordedBy: meeraUser._id }),
    buildSession({
      studentId: meeraProfile._id,
      activity: identify,
      environment: 'school',
      completedAt: daysAgo(13),
      recordedBy: meeraUser._id,
      options: { assist: { 2: 'visual_prompt' }, observations: 'Used the object card to help name the item.' },
    }),
    buildSession({
      studentId: meeraProfile._id,
      activity: identify,
      environment: 'school',
      completedAt: daysAgo(6),
      recordedBy: meeraUser._id,
      options: { assist: { 2: 'visual_prompt', 4: 'verbal_prompt' } },
    }),
    buildSession({
      studentId: meeraProfile._id,
      activity: identify,
      environment: 'home',
      completedAt: daysAgo(2),
      recordedBy: meeraUser._id,
      options: {
        assist: { 0: 'verbal_prompt', 1: 'verbal_prompt', 2: 'demonstration', 3: 'visual_prompt', 4: 'physical_assistance' },
        performance: 'continuous_assistance',
        attempts: 2,
        duration: 540,
        observations: 'Meera recognised the objects but preferred to point rather than name them at home.',
      },
    }),
    buildSession({ studentId: meeraProfile._id, activity: matching, environment: 'school', completedAt: daysAgo(14), recordedBy: meeraUser._id }),
    buildSession({ studentId: meeraProfile._id, activity: matching, environment: 'school', completedAt: daysAgo(8), recordedBy: meeraUser._id }),
    buildSession({ studentId: meeraProfile._id, activity: matching, environment: 'school', completedAt: daysAgo(1), recordedBy: meeraUser._id }),
    buildSession({ studentId: meeraProfile._id, activity: teeth, environment: 'school', completedAt: daysAgo(7), recordedBy: meeraUser._id }),
  ];

  const sessions = await LearningSession.create(sessionSeeds);
  const homeHands = sessions[6];
  const homeIdentify = sessions[10];

  await HomeReport.create([
    {
      studentId: aaravProfile._id,
      submittedBy: aaravUser._id,
      activityId: hands._id,
      learningSessionId: homeHands._id,
      performance: homeHands.performance,
      stepResults: homeHands.stepResults,
      observations: homeHands.observations,
      submittedAt: homeHands.completedAt,
    },
    {
      studentId: meeraProfile._id,
      submittedBy: meeraUser._id,
      activityId: identify._id,
      learningSessionId: homeIdentify._id,
      performance: homeIdentify.performance,
      stepResults: homeIdentify.stepResults,
      observations: homeIdentify.observations,
      teacherFeedback:
        'Thank you, Meera. The pointing is a useful step — at school we are pairing the point with the spoken name. Let’s keep the same card order at home this week.',
      feedbackBy: teacher._id,
      feedbackAt: daysAgo(1, 16),
      submittedAt: homeIdentify.completedAt,
    },
  ]);

  await refreshRecommendations(aaravProfile._id);
  await refreshRecommendations(meeraProfile._id);

  console.log('Seed complete.');
  console.log('Demo accounts:');
  console.log('  Admin    admin@stepwise.app / Admin123!');
  console.log('  Teacher  teacher@stepwise.app / Teacher123!');
  console.log('  Student  aarav@stepwise.app / Student123!');
  console.log('  Student  meera@stepwise.app / Student123!');
  console.log(`${activities.length} activities, ${assignments.length} assignments, ${sessions.length} sessions.`);

  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
