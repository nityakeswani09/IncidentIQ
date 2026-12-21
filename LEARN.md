# Learn IncidentIQ
## Files
- client/src/main.jsx: React UI, state, form, fetch and filters.
- client/src/style.css: responsive visual layout.
- server/index.js: Express routes, Mongoose schema and database connection.
- server/validation.js: business rules and SLA deadline function.
- server/validation.test.js: automated tests using Node's built-in test runner.
- server/.env: your private configuration (create from example).

## Follow one incident
1. Type a title in the form. React onChange calls change(), updating form state with setForm.
2. Submit. save() prevents the browser's default reload, converts the form object to JSON and calls request() with POST.
3. Express parses JSON using express.json(). The POST route calls validate().
4. deadline() adds hours based on severity. Incident.create() saves a document to MongoDB using Mongoose.
5. The backend responds with HTTP 201 and the saved document. The frontend calls load() to retrieve the list and setItems() updates the UI.
6. Editing uses PUT with the MongoDB _id; deleting uses DELETE. Filtering uses JavaScript Array.filter locally.

## Interview questions
- What is MERN? MongoDB, Express, React, Node.js.
- What is Node? JavaScript runtime outside the browser. Express is a web framework running on Node.
- What is Mongoose? A library that models MongoDB documents and supports queries and schema validation.
- What is state? Data managed by React that triggers UI rendering when updated.
- Why validate twice? Frontend improves UX; backend protects data even when callers bypass the UI.
- What is async/await? Syntax for waiting for promises without blocking the JavaScript event loop while I/O completes.
- What is REST? An architectural style using resources and HTTP semantics; this API exposes incident resources.
- Why .env? Keeps deployment-specific settings and credentials separate from source code. .gitignore excludes secrets.
- What is SLA? A service-level target; this prototype calculates resolution due dates based on severity.
- What would you improve? Authentication, role permissions, pagination, audit history, notifications, integration tests.

## Your learning exercise
Change the Critical deadline from 2 to 4 hours in validation.js. Update the corresponding unit test and run npm test. Then revert both changes or document the new policy. This teaches you how business logic and tests work together.
