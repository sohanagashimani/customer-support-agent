# Harbor Supply Support

Harbor Supply is a fictional online shop for home and everyday essentials. Its support chat answers questions about shipping, tracking, returns, refunds, cancellations, and damaged or missing items. For live order status and order changes, it directs customers to store support.

Express streams Gemini replies as they arrive and saves completed turns in MongoDB. JWT cookies protect each user's conversation history.

[Live demo](https://harbor-supply-support.web.app/)

## Local setup

1. Copy `server/.env.example` to `server/.env`. Set `GEMINI_API_KEY` to your Gemini API key and `JWT_SECRET` to a random string of at least 32 characters. Generate a secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
2. Run `docker compose up --build` and open http://localhost:8080. Compose starts the app and a local MongoDB instance.
3. Create an account, ask about returns, then sign out and sign back in to reopen the saved chat.

For hot reload, run `docker compose up -d mongo` and `npm ci` with Node.js 22.12 or newer. Start `npm run dev:api` and `npm run dev:web` in separate terminals, then open http://localhost:5173.

## Debugging locally

- For the Compose app on port 8080, run `docker compose logs --tail=50 -f app` from the repository root. Keep it open and reproduce the issue. Use `docker compose logs --tail=50 mongo` for database startup issues.
- For Vite on port 5173, watch the terminal running `npm run dev:api` for Express and Gemini errors. The Vite terminal shows frontend and proxy logs.
- In browser DevTools, open **Network** and select `POST /api/chat/send` to see the status and customer-facing response. Provider diagnostics are written to the Express logs.
- Match the response's `X-Request-Id` header to the server's `request_failed` log. Gemini failures include the model, API version, elapsed time, and whether any reply text arrived. Development also logs completed API requests.
- After editing `server/.env`, run `docker compose up -d --force-recreate app` for Compose or restart the `npm run dev:api` process for hot reload.

## Environments

- **Local** loads `server/.env` and uses the Compose MongoDB instance by default. The same file configures host and container runs. Compose sets its internal database URL explicitly.
- **Production** injects `MONGODB_URI` (Atlas), `JWT_SECRET`, `GEMINI_API_KEY`, and optionally `GEMINI_MODEL` at runtime. The image defaults to `NODE_ENV=production`, serves the built frontend, and uses secure session cookies over HTTPS. Keep production secrets in the hosting platform's secret store.

## Firebase Hosting and Cloud Run

`firebase.json` serves the Vite build from `client/dist` and forwards `/api/**` to the Cloud Run service `harbor-supply-api` in `us-central1`. Deploy both to the same Firebase-enabled Google Cloud project. Use `SERVE_CLIENT=false` on Cloud Run for this split deployment.

The `harbor-supply` Hosting target keeps deployment scoped to the assessment site. After building the client and deploying the API, deploy with `firebase deploy --only hosting:harbor-supply --project rep-tracker-mvp`.

### Manual GitHub deployments

The `Deploy frontend` and `Deploy backend` workflows run from the Actions tab using **Run workflow** on `main`. The frontend publishes the dedicated Firebase Hosting target. The backend builds a new image and updates the existing Cloud Run service, keeping its runtime configuration and secret references.

The workflows exchange GitHub's identity for short-lived Google credentials. The Workload Identity provider accepts manual runs of these two workflows on `main`. GitHub Actions reads the provider and deployer identities from `GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_FRONTEND_DEPLOYER_SERVICE_ACCOUNT`, and `GCP_BACKEND_DEPLOYER_SERVICE_ACCOUNT`.

The frontend deployer has Firebase Hosting Admin on the shared project and Cloud Run Viewer on `harbor-supply-api` so Hosting can validate the `/api` rewrite. The backend deployer has Artifact Registry Writer on `harbor-supply-images`, Cloud Run Developer on `harbor-supply-api`, and permission to use its runtime service account. The application secrets stay in Secret Manager.

Production uses the secure `__session` cookie so Firebase Hosting can forward it to Cloud Run. Set the Atlas URI, production JWT secret, and Gemini key on the Cloud Run service through Secret Manager. Cloud Build reads the root Dockerfile. The `.gcloudignore` file limits its source upload to build inputs.

`npm run build` checks TypeScript and builds both workspaces.

`npm run lint` checks the client and server. `npm run format:check` checks formatting.

## Client structure

- `routes` owns routing and authentication guards.
- `modules/auth` and `modules/chat` group feature-specific API queries and UI.
- `@api` handles shared HTTP requests, and `@components` contains reusable UI.
- Both workspaces keep fixed settings and domain values in `@constants/*.constants.ts` as uppercase named exports.

## Server structure

- `resources/auth` and `resources/chat` group routes, controllers, request schemas, and services.
- `@dataAccess` owns MongoDB queries. `@model` defines persisted documents.
- `@middlewares` handles shared authentication and request errors. `@config` parses environment and session settings.
- `@routes` mounts resource routers, and `@server` separates Express setup from process startup.
