# Deployment Log Tracker

A MERN-stack app for logging deployments per service and environment, so a
small team can see what was deployed, where, and whether it succeeded or failed.

## Problem it solves

Small teams lose track of which version went to which environment and which
deployments failed. This app is a single place to record deployments and review them.

## Features

- Register and log in (bcrypt password hashing, JWT authentication)
- Protected routes on the frontend and backend
- Create, view, edit and delete deployments (service, environment, version,
  status, notes)
- Filter deployments by service, environment and status
- Status badges, plus loading, empty and error states in the UI
- Request validation with Zod and centralised JSON error handling
- Health-check endpoint
- Seed script that creates a demo user and 30 sample deployments

## Tech stack

| Layer    | Technology                                       |
| -------- | ------------------------------------------------ |
| Database | MongoDB Atlas, Mongoose                          |
| Backend  | Node.js, Express.js, Zod, bcryptjs, jsonwebtoken |
| Frontend | React (Vite), React Router, Axios                |
| Tests    | Node's built-in test runner                      |
| AI tool  | Code0 (CodeZero) VS Code extension               |

## Architecture

```
deployment-tracker/
├── server/
│   ├── src/
│   │   ├── config/        database connection
│   │   ├── models/        User, Deployment
│   │   ├── controllers/   request handlers
│   │   ├── routes/        authRoutes, deploymentRoutes
│   │   ├── middleware/    auth, validation, errorHandler
│   │   ├── validators/    Zod schemas
│   │   ├── app.js         Express app (exported, does not listen)
│   │   ├── seed.js        demo user and sample data (npm run seed)
│   │   └── server.js      loads env, connects DB, starts the server
│   ├── tests/
│   └── .env.example
└── client/
    ├── src/
    │   ├── api/           axios instance (adds JWT, handles 401)
    │   ├── context/       AuthContext
    │   ├── components/    ProtectedRoute, navbar, deployment components
    │   └── pages/         Login, Register, Deployments
    └── .env.example
```

`app.js` and `server.js` are split so the Express app can be tested without
opening a port.

**Data model**

- **User:** name, email (unique), passwordHash, timestamps
- **Deployment:** service, environment (`dev | staging | production`), version,
  status (`success | failed | rolled_back | in_progress`), notes (max 500),
  deployedBy (ref User), deployedAt, timestamps. Compound index on
  `{service, environment, deployedAt: -1}`.

## API endpoints

| Method | Route                  | Auth | Description                         |
| ------ | ---------------------- | ---- | ----------------------------------- |
| GET    | `/api/health`          | No   | Health check                        |
| POST   | `/api/auth/register`   | No   | Create a user; returns user and JWT |
| POST   | `/api/auth/login`      | No   | Returns user and JWT                |
| GET    | `/api/deployments`     | Yes  | List deployments                    |
| POST   | `/api/deployments`     | Yes  | Create a deployment                 |
| GET    | `/api/deployments/:id` | Yes  | Get one deployment                  |
| PUT    | `/api/deployments/:id` | Yes  | Update a deployment                 |
| DELETE | `/api/deployments/:id` | Yes  | Delete a deployment                 |

Protected routes need the header `Authorization: Bearer <token>`.

## Setup and installation

**Prerequisites:** Node.js 20+, Git, and a MongoDB Atlas free cluster
(or a local MongoDB).

```bash
git clone https://github.com/Mritumjai/deployment-tracker.git
cd deployment-tracker
```

### Backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`, with each variable on its own line:

```dotenv
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/deployment-tracker?retryWrites=true&w=majority
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=24h
```

Generate a secret with:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

In Atlas, create a database user and add your IP under **Network Access**.
URL-encode special characters in the password.

### Frontend

```bash
cd client
npm install
cp .env.example .env
```

`client/.env` should contain:

```dotenv
VITE_API_URL=http://localhost:3000/api
```

## Running the application

Use two terminals.

```bash
# Terminal 1: API on http://localhost:3000
cd server
npm run dev

# Terminal 2: frontend on http://localhost:5173
cd client
npm run dev
```

Check the API at `http://localhost:3000/api/health`, then open
`http://localhost:5173`, register an account and log in.

### Optional: load demo data

```bash
cd server
npm run seed
```

This creates a demo user (`demo@example.com`) and replaces that user's
deployments with 30 varied records (12 success, 6 failed, 6 rolled back,
6 in progress). It only runs when `NODE_ENV` is `development` or `test`, and
it only touches the demo user's data. Log in as the demo user to see a
populated Deployments page.

## Testing

```bash
cd server
npm test
```

There are 4 automated tests (all passing): health check, 404 handling, invalid
registration, and unauthenticated access to deployments.

**Manually verified**

- Registration and login against MongoDB Atlas, with a signed JWT returned
- Login and register from the React UI, with the session kept after refresh
- Creating, editing and deleting deployments from the UI, with the resulting
  documents confirmed in MongoDB Atlas
- Status badges and the service, environment and status filters
- Validation and error messages for invalid input and failed logins
- No errors in the browser console during normal use

## Screenshots

**Login**

![Login page](docs/screenshots/login.png)

**Invalid credentials error**

![Error message for invalid login](docs/screenshots/invalid-credentials.png)

**Deployments list with status badges**

![Deployments page](docs/screenshots/deployments.png)

**Add deployment**

![Add deployment form](docs/screenshots/adddeployment.png)

**Edit deployment**

![Edit deployment form](docs/screenshots/editdeployment.png)

**Delete confirmation**

![Delete deployment confirmation](docs/screenshots/deletedeployment.png)

**Filters (service, environment, status)**

![Filter example 1](docs/screenshots/filters1.png)
![Filter example 2](docs/screenshots/filters2.png)
![Filter example 3](docs/screenshots/filters3.png)

## AI development experience (Code0)

I used the Code0 (CodeZero) VS Code extension with an OpenRouter free model. I
gave it focused prompts that named the files and behaviour I wanted, and for
frontend prompts told it to read the real backend routes first so the API
calls matched. I reviewed the generated changes, ran the code, and fixed the
problems that came up. These are 4 specific tasks:

### 1. Backend scaffold, auth and deployment CRUD

- **Prompt:** "Set up a MERN backend in `server/` for a Deployment Log Tracker
  with Express, Mongoose, dotenv, cors, bcrypt, jsonwebtoken and Zod..."
- **How Code0 helped:** Generated the folder structure, the Mongoose models with
  the compound index, bcrypt/JWT auth, Zod-validated deployment CRUD, the
  central error handler and 4 tests. It built auth and CRUD beyond the scaffold
  I asked for.
- **What I verified myself:** Ran the server against Atlas, registered a user
  and received a signed JWT, and checked the stored user and deployment
  documents in Atlas. Ran `npm test`: all 4 tests pass.
- **Changes I made:** Fixed the Atlas connection setup myself (public DNS
  servers in `server.js`, IP allow-list, `.env` formatting; see task 4).
- **Outcome:** Working API; commit `66d5809`.

### 2. Frontend scaffold and authentication

- **Prompt:** "Create a Vite + React app in `client/`. First read
  `server/src/routes` and `server/src/controllers`... axios instance with a JWT
  interceptor, AuthContext, ProtectedRoute, Login and Register pages..."
- **How Code0 helped:** Created the Vite app, axios client with a Bearer-token
  interceptor and 401 handling, AuthContext, protected routing, and the
  Login/Register forms with validation and error messages.
- **What I verified myself:** Registered and logged in from the UI, and checked
  the requests in the browser Network tab. The session survived a refresh.
- **Changes I made:** Corrected the API base URL (`VITE_API_URL` must include
  `/api`) and restarted Vite so it picked up `client/.env`.
- **Outcome:** Working login and registration flow; commit `a6cfece`.

### 3. Deployments page

- **Prompt:** "Read the deployment routes, controllers and response shapes in
  `server/` first... Build a Deployments page with a table, filters, an add/edit
  modal, delete confirmation, and loading, empty and error states..."
- **How Code0 helped:** Built the Deployments page with a table (service,
  environment, version, status badge, deployed at), service/environment/status
  filters with a clear option, add/edit and delete actions, and loading, empty
  and error states, and made it the default page after login.
- **What I verified myself:** Created, edited and deleted deployments in the UI,
  confirmed the documents in Atlas, checked that filters and badges behave
  correctly, and saw an error message for invalid input. The browser console
  showed no errors.
- **Changes I made:** none after review
- **Outcome:** Working deployments page backed by the API; commit `a6cfece`.

### 4. Debugging a failing registration (found via server logs)

- **Symptom:** Registration returned a generic `{"message":"Internal Server
Error"}`, because the error handler hides internals from API responses.
- **Diagnosis:** I read the server terminal and found a MongoDB write-concern
  error whose name contained `JWT_SECRET=...`.
- **Cause:** Two `.env` lines had merged, so `w=majority` ran into the next
  variable. The secret was never defined either.
- **Fix:** Put each variable on its own line, generated a real secret, and
  restarted the server.
- **Outcome:** Registration returned the user and a token.

### 5. Seed script for demo data

- **Task:** Make the app easy to review by loading realistic sample data.
- **Prompt:** "Create `server/src/seed.js` that connects to MongoDB, finds or
  creates a demo user, replaces that user's deployments with 30 varied records
  across 3 services, all environments and all four statuses, and prints counts
  per status. Add an npm script `seed`."
- **How Code0 helped:** Wrote the script and the `seed` npm script, and added a
  guard so it only runs in development or test environments. It reported the
  expected counts (success 12, failed 6, rolled back 6, in progress 6) but did
  not run the script, because it deletes data.
- **What I verified myself:** Ran `npm run seed` myself. It failed first with
  the Atlas DNS error (`querySrv ECONNREFUSED`), because the DNS workaround
  was not applied to the seed script's connection; I fixed that, re-ran it,
  and confirmed the 30 documents in Atlas.
- **Changes I made:** Applied the DNS fix so the script connects.
- **Outcome:** Seed script works; commit `4e6297d`.

### Other tooling challenges

- **OpenRouter 400 error:** my first large prompt failed with an invalid
  tool-call JSON error, caused by a truncated tool call. I restarted with
  smaller, focused prompts.
- **Plan approval:** Planned mode initially could not submit its plan on the free
  model; once approval worked, I chose to build on `main`.
- **Free-tier limit:** I reached OpenRouter's daily free-request limit (50), so I
  spaced out prompts.
- **Copilot CLI provider:** CodeZero could not find the CLI on the PATH, so I
  continued with OpenRouter.
- **Database-backed tests:** I started an agent task for these but stopped it
  because it was taking too long, and did not include its output in the repo.

## Troubleshooting notes (from development)

- **`querySrv ECONNREFUSED` on startup:** some networks fail the Atlas
  `mongodb+srv` DNS lookup. The backend sets public DNS servers for Node as a
  workaround, which also applies to the seed script.
- **"Could not connect to any servers":** add your current IP in Atlas under
  Network Access.
- **Frontend 404 or `ERR_CONNECTION_REFUSED`:** check that the backend is
  running and that `VITE_API_URL` includes `/api`. Restart Vite after editing
  `client/.env`.

## Known limitations

- Automated tests use Node's built-in runner, not Supertest, and cover only
  the health route, 404 handling, registration validation and unauthenticated
  access. Database-backed flows were tested manually.
- Not implemented: server-side pagination, per-service timeline, and
  failure-rate statistics and dashboard. Planned as next steps.
- No database-backed automated tests yet (planned: Supertest with an in-memory
  MongoDB).
- JWTs are stored in `localStorage`, which is simple but exposed to XSS; a
  production app would use httpOnly cookies.
- No role-based access: any logged-in user can edit any deployment.

## Author

Mritumjai M, built as a technical assessment for Frigga Cloud Labs.
