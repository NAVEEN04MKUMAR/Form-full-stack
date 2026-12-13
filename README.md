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

## Possible improvements

- Automated tests (Jest + Supertest for the API, React Testing Library for the client)
- Rate limiting on `/login` and `/register`
- Refresh tokens or httpOnly cookies instead of `localStorage`
- Password change and password reset flows
