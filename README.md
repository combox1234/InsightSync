# InsightSync - Unified Performance Dashboard (MERN)

Full-stack MERN project with:
- React + Tailwind frontend (`client`)
- Node.js + Express + MongoDB backend (`server`)
- JWT auth
- Dashboard, Analytics, Reports, Integrations, Notifications, and Settings screens
- API-level validation and centralized error handling

## 1) Setup

### Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### Frontend
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Backend default: `http://localhost:5000`  
Frontend default: `http://localhost:5173`

MongoDB default URI: `mongodb://127.0.0.1:27017/insightsync`

## 2) Demo Login

Use the UI auth form:
- Email: `demo@insightsync.io`
- Password: `password123`

If user does not exist, sign up once from the auth screen.

## 3) Backend API Prefix

`/api/v1`

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`

### Core
- `GET /dashboard`
- `GET /analytics`
- `GET /reports`
- `POST /reports`
- `GET /integrations`
- `PATCH /integrations/:id`
- `GET /notifications`
- `PATCH /notifications/:id/read`
- `PATCH /notifications/read-all`
- `GET /profile`
- `PUT /profile`

## 4) Error Handling Highlights

- Request validation with `zod`
- Consistent JSON error responses:
  - `success: false`
  - `message`
  - optional `details`
- Mongoose duplicate key/cast/validation errors normalized
- 404 route handler
- Global error middleware

