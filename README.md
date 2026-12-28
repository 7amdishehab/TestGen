# TestGen

TestGen turns a written requirement into test cases. You add a user story to a
project, generate its positive, negative and boundary cases, remove the ones you
don't need, and download the rest as Excel, Word or PDF.

This repository is the web client. It talks to the TestGen gateway over REST.

## Run it

```bash
npm install
cp .env.example .env
npm run dev
```

`VITE_API_BASE_URL` points at the gateway (default `http://localhost:8072`). In
development, requests to a local gateway go through the Vite proxy, so CORS is
not involved.

| Command             | What it does          |
| ------------------- | --------------------- |
| `npm run dev`       | Development server    |
| `npm run build`     | Production build      |
| `npm run lint`      | ESLint                |
| `npm run typecheck` | TypeScript, no output |

## Pages

- `/` and `/how-it-works`: public
- `/sign-in`, `/sign-up`, `/verify-email`, `/forgot-password`, `/reset-password`
- `/dashboard`, `/projects`, `/upload-requirements?projectId=1`, `/export`,
  `/user-profile`: signed in only. Someone sent to sign in returns to the page
  they asked for.

## Where things are

- `src/router/AppRouter.tsx`: every route, each page loaded on demand
- `src/lib/apiClient.ts`: all requests. A 401 ends the session everywhere.
- `src/context/AuthContext.tsx`: the signed-in user
- `src/features/landing`, `src/features/auth`, `src/features/app`: pages by area
- `src/index.css`: colours and type. Green, red and yellow marks always mean
  positive, negative and boundary.

`BACKEND_API_GAPS.md` lists what the client still needs from the backend.

Built with React 19, TypeScript, Vite and Tailwind CSS 4.
