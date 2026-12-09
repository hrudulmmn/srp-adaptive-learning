# Stepwise

Stepwise is a calm, activity-based learning platform for autistic learners and children with intellectual or developmental disabilities. Teachers build step-by-step activities, students practise them at their own pace, and learners record how home practice went. A rule-based adaptive engine turns those observations into suggestions that a teacher reviews and approves.

The workflow is **Demonstrate → Practise → Observe → Adapt**. There are no timers, leaderboards or negative labels, and progress is always measured against the learner's own history.

## Roles

| Role | What they can do |
| --- | --- |
| Student | Work through assigned activities, record home practice, and read teacher replies. |
| Teacher | Build activities, assign them, review home reports, approve suggestions and see analytics. |
| Admin | Platform overview, user management, and the full teacher toolset across every learner. |

Account creation follows **Admin → Teacher → Student**:

- **Admin** creates teacher accounts and can also create student accounts (with an assigned teacher).
- **Teacher** creates student accounts for their own learners.
- **Students** cannot create accounts. There is no public registration or parent role.

When a teacher or student account is created, the system generates a temporary password (shown once to the creator). On first sign-in the user must set a new password before accessing their dashboard. Admin password resets also require the user to set a new password on next sign-in. The seeded demo accounts keep their configured passwords and are not forced through first-login password change.

## Stack

| Layer | Technology |
| --- | --- |
| Client | React 18, Vite, Tailwind CSS, React Router, Axios, Lucide, Recharts |
| Server | Node.js, Express, JWT, bcryptjs, Mongoose |
| Database | MongoDB |

## Structure

```
SRP/
├── client/                 React app
│   └── src/
│       ├── components/     Shared UI, ActivityArt SVG illustrations
│       ├── context/        Auth and toast providers
│       ├── hooks/          useApi
│       ├── layouts/        Dashboard shell, student shell
│       ├── pages/          admin/, teacher/, student/ screens
│       ├── services/       Axios instance
│       └── utils/          Labels, date formatting, speech
├── server/                 Express API
│   ├── config/             Mongo connection
│   ├── controllers/        Route handlers (incl. admin)
│   ├── middleware/         Auth, RBAC, errors
│   ├── models/             User, StudentProfile, Activity, Assignment,
│   │                       LearningSession, HomeReport, Recommendation
│   ├── routes/             /api/* routes
│   ├── seed/               Demo data script
│   ├── services/           Adaptive engine, sessions, analytics, recommendations
│   ├── tests/              Adaptive engine tests
│   └── utils/              Access/ownership helpers, http helpers
└── Docs/                   Original project documents
```

## Requirements

- Node.js 18+
- MongoDB running locally (or a connection string to a hosted instance)
- npm

## Install

```bash
cd server
npm install
copy .env.example .env    # Windows
# cp .env.example .env    # macOS / Linux

cd ../client
npm install
```

Edit `server/.env` before starting:

```ini
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/stepwise
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

## Seed the demo data

With MongoDB running:

```bash
cd server
npm run seed
```

This clears and recreates 9 activities, 7 assignments, 15 learning sessions, 2 home reports and a set of pending recommendations.

## Run

```bash
# terminal 1
cd server
npm run dev        # http://localhost:5000

# terminal 2
cd client
npm run dev        # http://localhost:5173
```

Production build: `cd client && npm run build`.

## Demo accounts

The login page keeps these demo credentials visible in the "Explore demo accounts" section.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@stepwise.app` | `Admin123!` |
| Teacher | `teacher@stepwise.app` | `Teacher123!` |
| Student | `aarav@stepwise.app` | `Student123!` |
| Student | `meera@stepwise.app` | `Student123!` |

Both students are assigned to the demo teacher. Teachers only see their own learners; admins see everyone. All checks are enforced on the server.

## Tests

```bash
cd server
npm test
```

Covers the rule-based adaptive engine (`services/adaptive.js`).

## API overview

All routes are under `/api` and require `Authorization: Bearer <token>` unless noted.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check (public) |
| `POST` | `/auth/register` | Disabled (returns 403; no public registration) |
| `POST` | `/auth/login` | Sign in (public, rejects deactivated accounts) |
| `GET` | `/auth/me` | Current user |
| `POST` | `/auth/change-password` | Change password (authenticated; requires current password) |
| `GET` | `/dashboard` | Role-aware teacher or admin dashboard |
| `GET` | `/admin/users` | List all users (admin) |
| `POST` | `/admin/users` | Create a teacher account (admin; returns one-time temporary password) |
| `PATCH` | `/admin/users/:id` | Update name, email or active status (admin) |
| `PATCH` | `/admin/users/:id/password` | Reset a password (admin) |
| `GET/POST` | `/students` | List / create students (teacher/admin; returns one-time temporary password) |
| `GET/PUT` | `/students/:id` | Read / update a student |
| `GET/POST` | `/activities` | List / create activities |
| `GET/PUT/DELETE` | `/activities/:id` | Read / update / delete an activity |
| `GET/POST` | `/assignments` | List / create assignments |
| `GET` | `/assignments/student/:studentId` | A student's assignments |
| `GET` | `/assignments/:id` | Assignment detail |
| `POST` | `/sessions` | Record a school learning session (student) |
| `GET` | `/sessions/student/:studentId` | Student sessions |
| `GET` | `/sessions/:id` | Session detail |
| `GET/POST` | `/reports` | List / record a home practice report (student) |
| `GET` | `/reports/child/:studentId` | Reports for one learner |
| `PATCH` | `/reports/:id/feedback` | Teacher reply to a home report |
| `GET` | `/recommendations` | Teacher recommendation queue |
| `GET` | `/recommendations/student/:studentId` | Recommendations for one student |
| `PATCH` | `/recommendations/:id` | Approve or dismiss (teacher or admin) |
| `GET` | `/analytics/student/:studentId` | Trend, categories, environments, difficult steps |

Approving a next-activity, practise-step or revision recommendation creates an assignment if the student has no active one for that activity. Observe and home/school-gap suggestions never create assignments automatically.

## How it works

- **Sessions** store per-step results (`completed`, `assistanceType`, `attempts`, `timeTaken`, `helpRequests`), the setting (`home` or `school`), duration and observations. School practice and self-reported home practice share the same server-side write path, so analytics compare like with like.
- **Performance** is derived from step results: independent, some assistance, continuous assistance, or not completed.
- **Adaptive engine** (`server/services/adaptive.js`) is a pure function with no ML or LLM. It flags difficult steps, repeated help-seeking, independent streaks and home/school gaps, then writes pending recommendations for teacher review.
- **Admin access** is a superset of teacher access: admins can view and edit any learner, activity, assignment, report or suggestion, plus manage user accounts.
- **Accessibility**: keyboard-operable controls, visible focus rings, ARIA labelling, reduced-motion support, large touch targets, and a tablet-first student layout.

## Known limitations

- JWTs are stored in `localStorage` and sent as bearer tokens. This is fine for an MVP but should move to httpOnly cookies before production.
- Audio steps accept an optional URL and otherwise fall back to the browser's speech synthesis. Voice availability varies by device.
- The client is a single bundle (~780 kB) with no code splitting yet.
- Out of scope: AR/VR, camera-based or emotion recognition, diagnosis, ML/LLM features, payments and social features.
