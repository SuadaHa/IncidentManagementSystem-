# Campus IT Service Desk and Incident Management System

A MERN-style coursework prototype: React + TypeScript client, Node.js + Express + TypeScript API, and MongoDB/Mongoose persistence.

## Requirements
- Node.js 20+
- npm
- MongoDB running locally or a MongoDB Atlas connection string

## Run locally

### 1. Configure the server
```bash
cd server
cp .env.example .env
```
Edit `server/.env` and set `MONGO_URI` and a long random `JWT_SECRET`.

### 2. Install and start the API
```bash
npm install
npm run dev
```
The API runs at `http://localhost:5000`. On first start it seeds demo accounts and incidents if the database is empty.

### 3. Install and start the client
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL shown (normally `http://localhost:5173`).

## Demo accounts
- Support staff: `support@campus.test` / `Support123!`
- Standard user: `student@campus.test` / `Student123!`

Change these credentials before using the project beyond local demonstration. Demo data is fictional.

## Main capabilities
- Registration and login with JWT
- Student view of their own incidents
- Support dashboard with incident totals and priority/status summaries
- Incident creation, search and filtering
- Support-only status changes, assignment and progress notes
- Separate incident history records
- Server-side validation, ownership checks and consistent error responses
- MongoDB indexes and paginated incident retrieval

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/profile`
- `GET /api/incidents`
- `POST /api/incidents`
- `GET /api/incidents/:id`
- `PATCH /api/incidents/:id`
- `GET /api/incidents/:id/history`
- `GET /api/dashboard` (support role)

All protected routes require `Authorization: Bearer <token>`.

## Important coursework notes
This is a working starter artefact, not evidence that you have personally completed every development activity. Run it, inspect and understand the code, adapt it, test it in Postman and record genuine screenshots, defects, fixes and Git commits. Do not claim tests passed until you have run them. The brief requires you to explain and evaluate your own implementation and disclose AI assistance in line with university guidance.

## Project structure
```text
server/
  src/
    config/ middleware/ models/ routes/ controllers/ services/ types/
client/
  src/
```
