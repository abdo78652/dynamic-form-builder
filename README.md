# Dynamic Form Builder

A web application where administrators and form designers visually build forms without code,
publish them, collect responses from community members, and review,
filter and export the submissions.

**Stack:** React 19 + TypeScript + Vite (frontend) · NestJS (backend) · JSON file storage

---

## Quick start

**Requirements:** Node.js 20 or later.

```bash
npm install     # installs the root, backend and frontend (via postinstall)
npm run dev     # starts the API (port 3000) and the web app (port 5173)
```

Open **http://localhost:5173**.

### Demo accounts
The login page has buttons that fill these in.

| Role | Email | Password |
|---|---|---|
| Admin | admin@its52.com | ua@1234 |
| Form Designer | d1@its52.com | ud1@1234 |
| Form Designer | d2@its52.com | ud2@1234 |
| Respondent | r1@its52.com | u_res@1234 |
| Respondent | r2@its52.com | u2_res@1234 |
| Respondent | r3@its52.com | u3_res@1234 |

### Resetting the demo data
The API copies `apps/backend/data/mock_data.json` to `apps/backend/data/db.json` on first start.
Delete `db.json` and restart to return to the original demo data.

## Features

### Core
- **Authentication & users:** login/logout; roles Admin, Form Designer and Respondent; user management (create, edit, delete, search) for admins
- **Form builder:** field palette with Text, Text Area, Number, Email, Mobile, ITS ID, Dropdown, Radio, Checkbox and Date; label, placeholder, options and required per field; save, edit, publish and close
- **Form renderer:** renders any published form from its JSON schema; validates before submitting (required fields, ITS ID exactly 8 digits, email, mobile); confirmation after submitting
- **Responses:** list per form with search and date filters; view a single response; export to CSV and Excel

### Good-to-haves implemented
- Extra field types: **Rating, Multi-select, Repeatable group** (e.g. family members)
- **Visual rule editor:** show a field, or make it required, based on an earlier answer
- **Undo / redo** in the builder, and a **live preview**
- **Duplicate form** and **duplicate field**
- **Open / close date-time** per form, and **one response per ITS ID**
- **Server-side pagination** for responses
- **Dashboard:** summary tiles, responses over time (7/30/90 days) and responses per form
- **Accessibility and responsive layout:** labelled inputs, error messages linked to fields, keyboard-friendly dialogs and focus styles; layouts adapt to mobile
- **Dark/Light Theme switch** Implemented the theme switcher in UI

---

## Folder structure

```
form-builder/
├─ package.json            # root scripts: install both apps, run both with one command
├─ apps/
│  ├─ backend/             # NestJS API
│  │  ├─ data/
│  │  │  ├─ mock_data.json # committed demo data (users, 4 forms, submissions)
│  │  │  └─ db.json        # live data, created on first start (git-ignored)
│  │  └─ src/
│  │     ├─ db/            # DbService: the only code that reads/writes the JSON file
│  │     ├─ auth/          # login, auth guard, requireRole helper
│  │     ├─ users/         # users API
│  │     ├─ forms/         # forms API (CRUD, publish, close, duplicate)
│  │     ├─ submissions/   # submissions API, responses, dashboard stats
│  │     ├─ logic/         # form-logic.ts: shared validation & conditional rules
│  │     └─ types.ts
│  └─ frontend/            # React + Vite
│     └─ src/
│        ├─ api/           # one file per API area; client.ts handles headers and errors
│        ├─ auth/          # AuthContext, route guard, roles/menu config, permissions
│        ├─ builder/       # builder reducer (+ undo/redo), palette, field properties, rule editor
│        ├─ renderer/      # FormRenderer, FieldInput, GroupField, default values
│        ├─ logic/         # form-logic.ts (same file as the backend's)
│        ├─ submissions/   # answer formatting, CSV/Excel export
│        ├─ pages/         # one folder/file per screen
│        ├─ layout/        # app shell (top bar + side menu)
│        ├─ styles/        # SCSS partials and theme variables
│        ├─ router.tsx
│        └─ types.ts
└─ README.md
```

---

## JSON schema format

A form is stored as JSON. The **Renderer** draws it, the **Builder** edits it, and the server
validates submissions against it.

```json
{
  "id": "form_feedback",
  "title": "Service Feedback Survey",
  "description": "Tell us about your experience.",
  "status": "published",
  "createdBy": "u_designer",
  "createdAt": "2026-11-14T04:35:00.000Z",
  "updatedAt": "2026-11-25T05:28:00.000Z",
  "publishedAt": "2026-11-25T05:28:00.000Z",
  "openAt": "optional ISO date",
  "closeAt": "optional ISO date",
  "fields": [
    {
      "id": "fb_source",
      "type": "radio",
      "label": "How did you hear about us?",
      "options": ["Friend", "Social media", "Other"],
      "validation": { "required": true }
    },
    {
      "id": "fb_source_other",
      "type": "text",
      "label": "Please specify",
      "validation": { "required": true },
      "showWhen": { "fieldId": "fb_source", "operator": "equals", "value": "Other" }
    }
  ]
}
```

### Field properties

| Property | Used by | Meaning |
|---|---|---|
| `id` | all | Unique id; answers are stored under it |
| `type` | all | `text`, `textarea`, `number`, `email`, `mobile`, `itsId`, `date`, `dropdown`, `radio`, `checkbox`, `multiselect`, `rating`, `group` |
| `label`, `placeholder`, `helpText` | all | Display text |
| `validation` | all | `required`, plus `minLength`/`maxLength` (text) and `min`/`max` (number) |
| `options` | dropdown, radio, checkbox, multiselect | List of choices (strings) |
| `maxRating` | rating | Highest rating (default 5) |
| `children` | group | The fields repeated in each entry |
| `showWhen` | all | Show the field only when the condition is true |
| `requiredWhen` | all | Make the field required when the condition is true |

Fixed rules come from the type: ITS ID is exactly 8 digits, mobile is exactly 10 digits, email must be valid.

**Conditions:** `{ "fieldId": "...", "operator": "...", "value": "..." }`, where the operator is one of
`equals`, `notEquals`, `contains` (checkbox lists), `lessThan` (numbers), `isEmpty` or `isNotEmpty`.

### Submissions
Answers are stored by field id. All values are text; checkbox/multi-select answers are lists;
a repeatable group is a list of rows.

```json
{
  "id": "sub_5",
  "formId": "form_census",
  "submittedBy": "u2_respondent",
  "itsId": "43422322",
  "submittedAt": "2026-12-09T15:30:00.000Z",
  "answers": {
    "cs_head": "Fatema Bohra",
    "cs_members": [
      { "m_name": "Yusuf Bohra", "m_relation": "Spouse" },
      { "m_name": "Zainab Bohra", "m_relation": "Daughter" }
    ]
  }
}
```

---

## Roles and permissions

| Action | Admin | Form Designer | Respondent |
|---|---|---|---|
| Manage users | ✅ | ❌ | ❌ |
| Create forms | ✅ | ✅ | ❌ |
| Edit, publish, close, delete forms | ✅ any form | ✅ own forms | ❌ |
| Duplicate forms | ✅ | ✅ | ❌ |
| View responses, export, dashboard | ✅ all forms | ✅ own forms | ❌ |
| Fill forms, see own submissions | ✅ | ✅ | ✅ |

Permissions are enforced on the server (auth guard + role checks); the UI hides what a user can't do.

---

## Architecture decisions

- **Schema-driven design.** A form is data (JSON). The Builder edits it, the Renderer reads it, and the server validates against it.
- **One shared logic file.** `form-logic.ts` (visibility, required rules, validation, cleaning a submission) is pure TypeScript used by **both** the browser and the server, so the two always agree. The browser gives instant feedback; the server never trusts the browser.
- **Published forms are read-only.** Once people can answer a form, its questions can't change underneath them. Changes go through *Duplicate*. This keeps old submissions consistent without full versioning.
- **Hidden fields are never required and never saved.**
- **Repository-style data access.** Only `DbService` touches the JSON file, so moving to a database (e.g. SQLite) means replacing one service. File reads/writes are synchronous, so concurrent requests can't overwrite each other.
- **Simple, isolated authentication.** Login returns the user; the browser sends `x-user-id` on each request; a single global guard identifies the user. Only the guard, login service and API client would change to move to JWT.
- **State management by kind of state:** React Context for the logged-in user; `useReducer` for the builder (with an undo/redo wrapper); React Hook Form for filling forms; the URL for the selected form on the Responses page; local state elsewhere.
- **Minimal dependencies:** no UI component library (plain SCSS with theme variables), no schema library (one validation function), self-hosted fonts.
- **Performance:** heavy pages (Dashboard, Builder) are lazy-loaded; the Excel library loads only when exporting; responses are paginated on the server; search inputs are debounced.

---

## Known limitations

- **Authentication is simplified:** header-based user id and plain-text passwords in the demo data. JWT and bcrypt hashing are planned.
- **JSON file storage** suits a demo, not production scale.
- **Types and form logic are copied** between frontend and backend instead of a shared package.
- **Rules:** one condition per rule; rules can only use fields above them; no rules inside repeatable groups.
- **Group fields** support basic input types only.
- **Undo** works per change; typing is not grouped into one step.
- **Builder** uses ↑/↓ buttons instead of drag-and-drop.
- **Respondents** see a list of their submissions, not the full answers.
- **Demo login buttons** show seeded credentials for reviewers; they would be removed in production.
- **Test coverage** Focus was on core logic; no component or end-to-end tests yet. Manual testing was done.

## Future improvements
JWT authentication with password hashing · SQLite/SQL database · shared types package · drag-and-drop builder ·
form versioning · file upload field · calculated fields · save and resume · shareable link / QR code ·
PDF export · component and end-to-end tests · multi-language / RTL.

---

## Conclusion

- **What was built:** a working form builder covering core requirements and several good-to-haves.
- **Key finding:** treating the form as data (a JSON schema) and sharing one validation file between
  browser and server kept the Builder, Renderer and API consistent and simple.
- **Main trade-offs:** locking published forms instead of versioning; simple header auth instead of JWT;
  JSON file instead of a database; ↑/↓ instead of drag-and-drop. Each kept the scope achievable in the
  time available while leaving a clear path to upgrade.

---

## Phase 2 roadmap:

**1. Security & data (first priority)**
- JWT authentication with bcrypt password hashing (replaces the demo header-based login)
- Move from the JSON file to a real database (SQLite / SQL Server) behind the existing DbService
- Zod schemas for request validation, with shared types inferred from them
- Shared workspace package for types and form logic (no more copied files)

**2. Quality**
- Component tests (React Testing Library) and end-to-end tests (Playwright)
- CI pipeline: lint, test and build on every push
- Error monitoring (Sentry) and a Lighthouse 90+ pass

**3. Product features**
- Form versioning, so published forms can be edited safely
- Drag-and-drop builder; grouped undo for typing
- File upload, calculated fields, save and resume later
- Shareable link + QR code, PDF export, email notification on new submissions
- Multi-language with RTL support (Lisan ud-Dawat)

**4. Platform**
- Field components documented in Storybook
- Evaluate Next.js for respondent-facing pages (server rendering for faster mobile loads); the NestJS API stays

**5. AI assistance (exploratory)**
- Builder copilot: describe a form in plain language and an agent generates the JSON schema
  (streamed to the builder via AG-UI), always saved as a draft for human review
- Conversational form filling using agent-rendered UI (A2UI), with the same validation rules
- Response insights: summaries of free-text answers and suggestions for form improvements
- Guardrails: server-side schema checks on all AI output, no personal data sent to models without consent