# Harbor Supply Support

An AI customer support chat for a fictional online store. [Live demo](https://harbor-supply-support.web.app/)

## What’s built

- Signup, login, and logout with JWT sessions and bcrypt password hashing.
- Live AI replies about store policies, with a referral to store support when a policy leaves a gap.
- Private chat history that users can reopen or delete.
- Per-account rate limiting on chat sends.

## Tech stack

- **Frontend** · React, TypeScript, Vite, TanStack Router and Query, Tailwind CSS
- **Backend** · Node.js, Express, Zod, express-rate-limit
- **Data and AI** · MongoDB, Mongoose, Gemini
- **Local and hosted** · Docker Compose, Firebase Hosting, Cloud Run, MongoDB Atlas, Google Cloud Secret Manager, GitHub Actions

## Architecture

```mermaid
flowchart LR
    Web["React app · Firebase Hosting"] <-->|/api| API["Express · Cloud Run"]
    API <-->|Stream replies| AI["Gemini"]
    API <-->|Read and save chats| DB["MongoDB Atlas"]
    Secrets["Secret Manager"] -->|Runtime secrets| API
```

## Run locally

1. Copy `server/.env.example` to `server/.env`. Set `GEMINI_API_KEY` and a random `JWT_SECRET` of at least 32 characters.
2. Run `docker compose up --build`. Compose starts the app and local MongoDB.
3. Open [localhost:8080](http://localhost:8080).
