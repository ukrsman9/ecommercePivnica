# Copilot Instructions for AI Coding Agents

## Project Overview
This is a full-stack e-commerce store with a Node.js/Express backend and a (presumed) JavaScript frontend. The backend is located in `backend/` and the frontend in `frontend/`.

## Architecture & Data Flow
- **Backend**: Organized by feature. Key folders:
  - `controllers/`: Business logic (e.g., `auth.controllers.js` for authentication)
  - `models/`: Data models (e.g., `user.model.js`)
  - `routes/`: API route definitions (e.g., `auth.route.js`)
  - `lib/db.js`: Database connection logic
  - `server.js`: Main Express app entry point
- **Frontend**: Structure not yet defined, but expected to be a separate SPA or static site.
- **Data Flow**: HTTP requests from frontend to backend API routes, which invoke controllers and models.

## Developer Workflows
- **Start Backend**: Run `node backend/server.js` from the project root or backend folder.
- **Dependencies**: Managed via `package.json` in the project root. Use `npm install` to install all dependencies.
- **Database**: Connection logic is in `backend/lib/db.js`. Update this file for DB config changes.
- **Debugging**: Use `console.log` in controllers/models. No custom debug tooling detected.

## Project-Specific Patterns
- **Modular Structure**: Each feature (e.g., auth) has its own controller, route, and model file.
- **Express Routing**: API endpoints are defined in `routes/` and use controller functions.
- **User Model**: See `backend/models/user.model.js` for user schema and methods.
- **Auth Flow**: See `backend/controllers/auth.controllers.js` and `backend/routes/auth.route.js` for login/register logic.

## Integration Points
- **Database**: All DB interactions go through `lib/db.js` and models in `models/`.
- **External Dependencies**: Managed in `package.json`. Check for packages like `express`, `mongoose`, etc.
- **Frontend-Backend Communication**: Via REST API endpoints defined in backend `routes/`.

## Conventions
- **File Naming**: Use lowercase and dot notation (e.g., `auth.controllers.js`).
- **Folder Structure**: Group by type (controllers, models, routes, lib).
- **No TypeScript or advanced build tools detected.**

## Example: Adding a New Feature
1. Create a new model in `backend/models/` (e.g., `product.model.js`).
2. Add a controller in `backend/controllers/` (e.g., `product.controllers.js`).
3. Define routes in `backend/routes/` (e.g., `product.route.js`).
4. Register the route in `backend/server.js`.

## Key Files
- `backend/server.js`: App entry point
- `backend/lib/db.js`: Database connection
- `backend/models/user.model.js`: User schema
- `backend/controllers/auth.controllers.js`: Auth logic
- `backend/routes/auth.route.js`: Auth API routes

---

**If any section is unclear or missing, please provide feedback so this guide can be improved.**
