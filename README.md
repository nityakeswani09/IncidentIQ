# IncidentIQ

IncidentIQ is a full-stack incident-management prototype built with React, Express, MongoDB, and Mongoose. It allows an operations team to report IT incidents, assign owners, track severity and status, calculate illustrative due dates, filter incident records, and reuse recorded resolutions.

This project is intended for local learning and demonstrations. SLA targets in this project are illustrative and should not be interpreted as an organizational policy.

## Problem statement

Untracked or poorly documented incidents can delay service restoration and make root-cause solutions difficult to reuse. IncidentIQ provides a single interface for:

- Recording incident details and assignments
- Prioritizing work by severity
- Tracking open, in-progress, and resolved incidents
- Identifying overdue incidents
- Filtering and searching incidents
- Preserving resolution notes for later reference

## Corporate use cases

The prototype demonstrates patterns that may support a corporate IT operations workflow:

- **IT service desk:** Record outages, assign technicians, and track resolution progress.
- **NOC operations:** Classify network, server, database, application, or security incidents.
- **Change and support teams:** Maintain resolution notes that can be reviewed as a local knowledge reference.
- **Operations reporting:** Review total, active, overdue, and resolved incident counts.

These examples describe potential use cases, not completed enterprise integrations. Authentication, authorization, audit history, notifications, role policies, and production deployment are not implemented.

## Features

- Create incidents with title, description, category, severity, status, assignee, and solution fields
- List incidents sorted by newest creation date
- Edit and delete incidents
- Calculate deadlines from severity:
  - Critical: 2 hours
  - High: 8 hours
  - Medium: 24 hours
  - Low: 72 hours
- Mark overdue incidents when unresolved and after the due date
- Search by title, description, assignee, solution, or category
- Filter by status and severity
- Switch between the incident queue and resolved-incident library
- Display loading, busy, empty, and API error states
- Validate payload fields and require a resolution before resolving an incident
- Reject invalid HTTP request body types with a client error response

## Technology stack

| Area | Technology |
|---|---|
| Frontend | React 18, Vite |
| Backend | Node.js, Express 4 |
| Database | MongoDB |
| Database library | Mongoose |
| API communication | Browser `fetch` |
| Styling | Plain CSS |
| Testing | Node.js built-in test runner |

## System architecture

```text
React UI
  -> HTTP fetch request
  -> Express routes
  -> Request validation
  -> Mongoose model
  -> MongoDB
  -> JSON response
  -> React state update and dashboard rendering
```

The backend exposes REST-style incident endpoints. MongoDB persists the incident documents. The frontend maintains application state for the form, incident list, filters, editing mode, loading status, and errors.

## Folder structure

```text
IncidentIQ/
|-- client/
|   |-- src/
|   |   |-- main.jsx       # React UI, state, API calls, and filtering
|   |   `-- style.css      # Responsive interface styles
|   |-- package.json
|   `-- vite.config.js
|-- server/
|   |-- index.js           # Express app, Mongoose schema, routes, and errors
|   |-- validation.js      # Input rules and deadline calculation
|   |-- validation.test.js # Node.js unit tests
|   |-- .env.example       # Environment variable template
|   `-- package.json
|-- package.json           # Setup, server, client, and test scripts
|-- .gitignore
`-- README.md
```

## Prerequisites

- Node.js 22 or newer
- npm
- A MongoDB Atlas cluster or a local MongoDB server
- Git and a modern browser

## Installation

From the project root:

```bash
npm run setup
```

This installs dependencies in both `server` and `client`.

## MongoDB configuration

### Option 1: MongoDB Atlas

1. Create a MongoDB Atlas cluster.
2. Create a database user with a separate username and password.
3. Add the machine’s current IP address to the cluster network access list.
4. Use **Connect > Drivers** to copy the connection string.
5. Use URL-encoded values for any special characters in the password.
6. Include the `incidentiq` database name in the connection URI.

Create `server/.env` from the example:

**PowerShell**

```powershell
Copy-Item server/.env.example server/.env
```

**macOS/Linux**

```bash
cp server/.env.example server/.env
```

Use placeholders when documenting or sharing the configuration:

```dotenv
MONGODB_URI=mongodb+srv://<DB_USERNAME>:<URL_ENCODED_PASSWORD>@<CLUSTER_HOST>/incidentiq
PORT=5000
```

Do not commit `server/.env` or real credentials. The repository `.gitignore` excludes environment and dependency files.

### Option 2: local MongoDB

The example configuration uses a local database:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/incidentiq
PORT=5000
```

MongoDB must be running before the backend starts.

## Running the application

Start the backend:

```bash
npm run server
```

The API listens on `http://localhost:5000` by default. A successful startup requires a MongoDB connection.

Start the Vite frontend in another terminal:

```bash
npm run client
```

Open `http://localhost:5173`.

The backend CORS configuration permits browser requests from `http://localhost:5173` and `http://127.0.0.1:5173`.

## API endpoints

| Method | Endpoint | Request body | Response |
|---|---|---|---|
| `GET` | `/api/incidents` | None | `200` with all incidents, newest first |
| `POST` | `/api/incidents` | Incident fields as JSON | `201` with the created incident |
| `PUT` | `/api/incidents/:id` | Incident fields as JSON | `200` with the updated incident, or `404` if missing |
| `DELETE` | `/api/incidents/:id` | None | `204` on success, or `404` if missing |

Valid incident fields are:

- `title`: string, 3–120 characters
- `description`: non-empty string, up to 2,000 characters
- `category`: `Server`, `Network`, `Database`, `Application`, `Security`, or `Other`
- `severity`: `Low`, `Medium`, `High`, or `Critical`
- `status`: `Open`, `In progress`, or `Resolved`
- `assignee`: optional string, up to 100 characters
- `solution`: optional string, up to 2,000 characters; required when status is `Resolved`

Example create request:

```bash
curl -X POST http://localhost:5000/api/incidents ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"Database connection failed\",\"description\":\"Application queries cannot reach the database\",\"category\":\"Database\",\"severity\":\"Critical\",\"status\":\"Open\",\"assignee\":\"Operations Team\",\"solution\":\"\"}"
```

This is a Windows `cmd.exe` example. In PowerShell, use `Invoke-RestMethod` or a compatible JSON string syntax.

## Validation improvements

`server/validation.js` now rejects request bodies that are `null`, arrays, or primitive values before field destructuring. Invalid bodies throw an error beginning with `Invalid`, allowing the existing Express error middleware to return HTTP `400 Bad Request` rather than an internal server error.

The request-body guard preserves the existing title, description, category, severity, status, assignee, solution, and resolved-status checks.

Unit coverage was added for:

- `null`
- `undefined`
- Arrays
- String, number, and boolean primitive values

These tests complement the existing valid incident, short title, invalid severity, resolution requirement, valid resolution, and deadline tests.

## Testing

Run all backend unit tests from the project root:

```bash
npm test
# or
npm --prefix server test
```

Recorded local results:

- **Server unit tests:** 10 passed, 0 failed
- **Invalid live POST payloads:** `null`, array, string, number, and boolean payloads all returned HTTP `400`
- **Array payload:** returned `{"error":"Invalid request body"}`
- **Client production build:** Vite built successfully with 21 modules transformed

The live backend checks used `POST /api/incidents` and did not create incident records.

Build the React client manually with:

```bash
npm --prefix client run build
```

## Code0 assistance

Code0 was used as a coding assistant during development and debugging:

- Explained the MongoDB, Express, Mongoose, CRUD, and React implementation in beginner-friendly terms
- Identified the header refresh button’s text contrast issue and suggested a minimal CSS selector
- Reviewed `server/validation.js` and identified the missing request-body type guard
- Added three focused unit cases for invalid body types and then expanded coverage to `null`, `undefined`, arrays, and primitives
- Verified the live API with invalid JSON payloads to confirm HTTP `400` responses
- Verified that the existing unit suite remained green

AI suggestions were reviewed and applied only where they matched the project behavior. The live and unit-test results above reflect commands performed in this environment.

## Limitations

- No authentication or role-based authorization
- No server-side pagination or database query filtering
- No audit history or incident timeline
- No email, Slack, SMS, or monitoring integrations
- No automated recovery checks or real-time updates
- Filtering and searching occur in the browser
- SLA values are elapsed hours rather than business-hour service agreements
- The project is not configured as a production deployment

## Future enhancements

- Add user authentication and role-based permissions
- Add incident comments, reassignment history, and audit events
- Add paginated or server-side search and filtering
- Add notifications and escalation rules
- Add integration tests for all CRUD routes
- Add database-backed resolution search
- Add business-hour SLA policies
- Add CI/CD workflows and a deployment configuration
- Add monitoring, structured logs, and health-check endpoints

## GitHub publishing

Before publishing, confirm that `server/.env`, `node_modules`, and `dist` are excluded and that no real database credentials appear in the repository.

Suggested commands:

```bash
git init
git add .
git status
git commit -m "Initial IncidentIQ MERN project"
git branch -M main
git remote add origin <YOUR_REPOSITORY_URL>
git push -u origin main
```
