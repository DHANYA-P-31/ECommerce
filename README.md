# Ecommerce App (React + Vite + MongoDB)

This project now includes:

- React frontend with route rendering using `Link` + `react-router-dom`
- Header with Lucide icon and Framer Motion hide/show on scroll
- Hover gender dropdown (Male/Female) to filter dresses
- Login/Signup page (username + password)
- `Admin View` button shown only when logged in
- Node/Express backend with MongoDB using Mongoose for auth

## Frontend routes

- `/` -> Home page with product list
- `/auth` -> Login/Signup
- `/admin` -> Protected admin page (requires login)

## Backend API routes

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/health`

## Project structure

- `src/` -> frontend app
- `server/` -> backend API and MongoDB models

## Setup

1. Install frontend dependencies:

```bash
npm install
```

2. Install backend dependencies:

```bash
npm --prefix server install
```

3. Configure backend env:

- Copy `server/.env.example` to `server/.env`
- Update values, especially `MONGO_URI` and `JWT_SECRET`

## Run

1. Start backend:

```bash
npm run dev:server
```

2. In another terminal, start frontend:

```bash
npm run dev
```

3. Seed the database when needed:

```bash
npm run seed
```

Frontend runs on `http://localhost:5173` and backend on `http://localhost:5000` by default.

## Build frontend

```bash
npm run build
```
