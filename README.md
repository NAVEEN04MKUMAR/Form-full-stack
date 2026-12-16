# Form Full Stack

A full-stack user account app: register, log in with JWT authentication, and view or update your profile. Built with an Express + MongoDB REST API and a React (Vite) client.

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)

## Overview

This project demonstrates a complete authentication flow across a separate backend and frontend:

- Passwords are hashed with bcrypt before they are stored.
- On register or login the API returns a signed JWT; the client stores it and sends it as `Authorization: Bearer <token>` on protected requests.
- Protected API routes are guarded by a shared auth middleware; protected pages in the client are guarded by a `ProtectedRoute` component.

## Quick start (clone and run)

**Prerequisites**

- [Node.js](https://nodejs.org/) 18 or newer (Vite 5 needs 18+; tested with Node 24 / npm 11)
- A MongoDB database - **required**. The easiest option is a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas); a local `mongod` ([download](https://www.mongodb.com/try/download/community)) also works.

```bash
git clone https://github.com/NAVEEN04MKUMAR/Form-full-stack.git
cd Form-full-stack
```

**1. Backend** (terminal 1, port 5003):

```bash
cd backend
cp .env.example .env          # macOS / Linux / Git Bash
```

```powershell
cd backend
Copy-Item .env.example .env   # Windows PowerShell
```

Fill in `backend/.env`:

| Variable | Required? | Where to get it |
| --- | --- | --- |
| `MONGODB_URI` | yes | Atlas: Database → Connect → Drivers, e.g. `mongodb+srv://<user>:<password>@<cluster>/formapp`; local: `mongodb://127.0.0.1:27017/formapp` |
| `JWT_SECRET` | yes | Any long random string: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `PORT` | no | Default `5003` |
| `CLIENT_ORIGIN` | no | Default `http://localhost:5173` (the Vite dev server) |

```bash
npm install
npm start
```

With a reachable database you should see `Connected to MongoDB` and `API listening on http://localhost:5003`; `GET http://localhost:5003/` returns `{"status":"ok","message":"Form API is running"}`.

**2. Frontend** (terminal 2, from the `Form-full-stack` folder; start it after the backend):

```bash
cd frontend
cp .env.example .env          # or: Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`, register an account, then log in. `VITE_API_URL` in `frontend/.env` (default `http://localhost:5003`) is what points the client at the API, and `CLIENT_ORIGIN` in `backend/.env` must allow the client's origin.

**Troubleshooting**

- `Missing required environment variable(s): MONGODB_URI, JWT_SECRET.` - `backend/.env` is missing or empty; copy it from `.env.example` and fill in both values.
- `MongoDB connection error: Invalid scheme, expected connection string to start with "mongodb://" or "mongodb+srv://"` - `MONGODB_URI` still holds the placeholder.
- `MongoDB connection error: connect ECONNREFUSED 127.0.0.1:27017` (after about 30 seconds) - no local MongoDB is running; start `mongod` or use an Atlas URI. On Atlas, also add your IP under Network Access.
- The client shows `Could not connect to the server` - the backend is not running or `VITE_API_URL` is wrong (restart `npm run dev` after editing `.env`).
- CORS error in the browser - add the client's origin (for example `http://localhost:5174` if Vite picked another port) to `CLIENT_ORIGIN`.

For full details see [Getting started](#getting-started).

## Features

- User registration with server-side and client-side validation (username, email format, password length, password confirmation)
- Duplicate username / email detection with a clear `409 Conflict` message
- Login with JWT (1 hour expiry by default)
- Protected profile page to view and edit username and email
- Logout, and automatic logout when the token is invalid or expired
- Configuration through environment variables (no secrets in code)

## Tech stack

| Layer    | Technology                                                   |
| -------- | ------------------------------------------------------------ |
| Backend  | Node.js, Express 4, Mongoose 8 (MongoDB), bcrypt, jsonwebtoken, cors, dotenv |
| Frontend | React 18, React Router 6, Axios, Vite 5, ESLint              |
| Database | MongoDB (local or MongoDB Atlas)                             |

## Architecture

```
+---------------------------+        HTTP / JSON         +-----------------------------+        +-----------+
|  React client (Vite)      |  ----------------------->  |  Express API                |  --->  |  MongoDB  |
|                           |  Authorization: Bearer JWT |                             |        |  (users)  |
|  pages/ RegisterForm      |                            |  routes/userRoutes.js       |        +-----------+
|         LoginForm         |  <-----------------------  |  middleware/auth.js  (JWT)  |
|         Dashboard  *      |      { token, user }       |  controllers/auth + user    |
|         UserDetails *     |                            |  models/User.js             |
|  * = ProtectedRoute       |                            |  config/config.js (env)     |
+---------------------------+                            +-----------------------------+
```

### Project structure

```
Form-full-stack/
├── backend/
│   ├── config/config.js            # Reads and validates environment variables
│   ├── controllers/
│   │   ├── authController.js       # register, login
│   │   └── userController.js       # get / update the logged-in user
│   ├── middleware/auth.js          # Verifies "Bearer <token>" and sets req.user
│   ├── models/User.js              # Mongoose user schema
│   ├── routes/userRoutes.js        # API routes
│   ├── utils/validation.js         # Input validation helpers
│   ├── index.js                    # App setup and server start
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api.js                  # Axios instance (base URL + Bearer token)
    │   ├── auth/                   # AuthContext, AuthProvider (token + user state)
    │   ├── components/             # NavBar, ProtectedRoute
    │   ├── pages/                  # RegisterForm, LoginForm, Dashboard, UserDetails
    │   └── App.jsx                 # Routes
    └── .env.example
```

## API reference

Base URL: `http://localhost:5003` (or the value of `PORT`).

| Method | Path             | Auth         | Description                                                                 |
| ------ | ---------------- | ------------ | --------------------------------------------------------------------------- |
| GET    | `/`              | None         | Health check                                                                |
| POST   | `/register`      | None         | Body `{ username, email, password, confirmpassword }`. Returns `201 { message, token, user }`; `400` invalid input; `409` username/email taken |
| POST   | `/login`         | None         | Body `{ email, password }`. Returns `200 { message, token, user }`; `401` wrong credentials |
| GET    | `/userdetails`   | Bearer token | Returns the logged-in user (`_id`, `username`, `email`, timestamps), never the password |
| PUT    | `/modifydetails` | Bearer token | Body `{ username, email }`. Returns the updated user; `409` if taken       |

Protected routes return `401` when the `Authorization: Bearer <token>` header is missing, malformed, invalid or expired.

## Getting started

### Prerequisites

- Node.js 18+ and npm
- A MongoDB database (local `mongod` or a free MongoDB Atlas cluster)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # then edit .env
npm run dev             # or: npm start
```

| Variable        | Description                                    | Example                          |
| --------------- | ---------------------------------------------- | -------------------------------- |
| `MONGODB_URI`   | MongoDB connection string (required)           | `your-mongodb-uri`               |
| `JWT_SECRET`    | Secret used to sign JWTs (required)            | `your-jwt-secret`                |
| `PORT`          | Port for the API (default `5003`)              | `5003`                           |
| `CLIENT_ORIGIN` | Allowed frontend origin(s) for CORS, comma-separated (default `http://localhost:5173`) | `http://localhost:5173` |
| `JWT_EXPIRES_IN`| Optional token lifetime (default `1h`)         | `1h`                             |

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

If `MONGODB_URI` or `JWT_SECRET` is missing, the server exits with a message naming the missing variables.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env    # optional, defaults to http://localhost:5003
npm run dev             # http://localhost:5173
```

| Variable       | Description              | Example                 |
| -------------- | ------------------------ | ----------------------- |
| `VITE_API_URL` | Base URL of the backend  | `http://localhost:5003` |

Other scripts: `npm run build` (production build to `dist/`), `npm run preview`, `npm run lint`.

## What I learned

- Structuring an Express API into routes, controllers, middleware, models and config
- Hashing passwords with bcrypt and issuing / verifying JWTs
- Writing reusable auth middleware with the standard `Bearer` scheme and correct HTTP status codes (400, 401, 404, 409, 500)
- Keeping secrets out of source code with environment variables and `.env.example`
- Configuring CORS correctly for a separate frontend origin
- React Router protected routes, React context for auth state, and an Axios instance with a request interceptor

## Optimization ideas

**Performance**
- The profile page calls `GET /userdetails` (a `User.findById`) every time it opens, although login already returned the `user` object that `AuthProvider` keeps; it could show that copy first and refetch in the background. `.lean()` on read-only queries would also skip Mongoose document hydration.
- `username` and `email` already have unique indexes in `models/User.js`, so login lookups by email are indexed; keep it that way if more query fields are added.

**Security**
- Add `helmet` and `express-rate-limit` (stricter on `/login` and `/register`) and limit the JSON body size (`express.json({ limit: '10kb' })`).
- The token and user are kept in `localStorage`; an httpOnly, `SameSite` cookie would keep the JWT out of reach of injected scripts.
- Move the hand-written checks in `utils/validation.js` to a schema library (zod or joi) and share the rules with the React forms.

**Code quality**
- Jest + Supertest tests for register / login / protected routes against an in-memory MongoDB (`mongodb-memory-server`), so tests need no real database.
- Add ESLint to the backend (the frontend already has it) and Prettier for both parts.

**DevOps**
- A `docker-compose.yml` with `mongo`, the API and the client so the whole stack starts with one command and no Atlas account.
- A GitHub Actions workflow running backend tests and the frontend `npm run lint` + `npm run build`; deploy the API to Render or Railway and the client to Vercel or Netlify.

**UX**
- Validate fields as the user types (the forms already disable the button while submitting), and link form errors to their inputs with `aria-describedby` for screen readers.

## Possible improvements

- Automated tests (Jest + Supertest for the API, React Testing Library for the client)
- Rate limiting on `/login` and `/register`
- Refresh tokens or httpOnly cookies instead of `localStorage`
- Password change and password reset flows
