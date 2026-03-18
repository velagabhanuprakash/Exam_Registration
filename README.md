# Exam Registration Portal

A full-stack MERN application that streamlines internal exam registration for students and administrators. Built with React, Node.js, Express, MongoDB Atlas, JWT authentication, and designed for deployment on Vercel.

## Problem Statement

University internal exam registration often involves manual paperwork, scattered information, and no centralized system for students to register or for admins to track registrations. This portal provides a unified, secure, and responsive solution for both students and administrators.

## Features

### Authentication & Authorization
- Student and Admin signup/login
- JWT-based authentication with 7-day expiry
- bcrypt password hashing
- Protected routes and role-based access control

### Student Features
- Register account and log in
- View available exams with filters
- Fill exam registration form (subject, department, semester, exam date)
- View submitted registrations
- Remove registration before deadline
- Mobile-responsive UI

### Admin Features
- Secure admin login
- Create, update, and delete exam listings
- View all student registrations
- Filter registrations by subject, department, semester, exam type, status
- Approve or reject registration records
- Dashboard with summary counts (total exams, registrations, pending, approved)

### Technical Highlights
- REST APIs with input validation
- Duplicate registration prevention
- Centralized error handling
- MongoDB indexes for optimized queries
- Vercel serverless-compatible API structure

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, React Router, Axios, CSS Modules |
| Backend | Node.js, Express |
| Database | MongoDB Atlas |
| Auth | JWT, bcryptjs |
| Validation | express-validator |
| Deployment | Vercel |

## Architecture

```
exam-registration-portal/
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── context/        # Auth context
│       ├── pages/          # Page components
│       ├── services/       # API client
│       └── styles/         # Global CSS
├── api/                    # Backend (Vercel serverless)
│   ├── auth/               # Auth controllers
│   ├── exams/              # Exam controllers
│   ├── registrations/      # Registration controllers
│   ├── middleware/         # Auth, error handling
│   ├── routes/             # Route definitions
│   └── index.js            # Vercel serverless handler
├── models/                 # Mongoose schemas
├── lib/                    # DB connection
└── scripts/                # Seed scripts
```

## Database Schema

### User
- `name`, `email`, `password`, `role` (student | admin)

### Exam
- `examTitle`, `subject`, `department`, `semester`, `examDate`, `registrationDeadline`, `instructions`, `examType`, `isActive`

### Registration
- `student` (ref: User), `exam` (ref: Exam), `status` (pending | approved | rejected), `hallTicket`, `metadata`

## Authentication Flow

1. User registers or logs in → backend validates, returns JWT
2. Client stores JWT in localStorage, sends `Authorization: Bearer <token>` on requests
3. Protected routes use `protect` middleware to verify JWT
4. Admin routes additionally use `adminOnly` middleware

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user (protected) |
| GET | /api/exams | List exams |
| GET | /api/exams/:id | Get exam by ID |
| POST | /api/exams | Create exam (admin) |
| PUT | /api/exams/:id | Update exam (admin) |
| DELETE | /api/exams/:id | Delete exam (admin) |
| POST | /api/registrations | Create registration (student) |
| GET | /api/registrations/my | My registrations (student) |
| GET | /api/registrations | All registrations (admin) |
| GET | /api/registrations/stats | Dashboard stats (admin) |
| PATCH | /api/registrations/:id | Update registration |
| DELETE | /api/registrations/:id | Delete registration |

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### Steps

1. **Clone and install**
   ```bash
   cd exam-registration-portal
   npm install
   ```

2. **Environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set:
   - `MONGODB_URI` – your MongoDB Atlas connection string
   - `JWT_SECRET` – a strong random string
   - `CORS_ORIGIN` – `http://localhost:5173` for local dev

3. **Create admin user**
   ```bash
   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=admin123 node scripts/seed-admin.js
   ```

4. **Run development servers**
   ```bash
   npm run dev
   ```
   - Frontend: http://localhost:5173
   - API: http://localhost:3001

5. **Test**
   - Sign up as a student at http://localhost:5173/signup
   - Log in as admin with the seeded credentials
   - Create exams as admin, register as student

## Vercel Deployment

### 1. Push to GitHub
Ensure the project is in a Git repository.

### 2. Import to Vercel
- Go to [vercel.com](https://vercel.com) → New Project
- Import your repository
- Root directory: `exam-registration-portal` (or `.` if repo root)

### 3. Environment Variables
In Vercel project settings → Environment Variables, add:

| Name | Value |
|------|-------|
| MONGODB_URI | Your MongoDB Atlas connection string |
| JWT_SECRET | Strong random string for production |

### 4. Build Settings
- Framework Preset: Other
- Build Command: `npm run build:client`
- Output Directory: `client/dist`
- Install Command: `npm install`

### 5. Deploy
Click Deploy. The API routes under `/api/*` will be served by serverless functions.

### Notes
- Ensure MongoDB Atlas allows connections from `0.0.0.0/0` (or add Vercel IPs) for serverless
- After deployment, create an admin user by running the seed script locally with the production `MONGODB_URI`, or create one directly in MongoDB Compass

## Screenshots

<!-- Add screenshots of login, dashboard, exam list, registration form -->

## Future Improvements

- Email notifications for registration confirmation
- Bulk import of students
- Export registrations to CSV
- Hall ticket generation
- Exam slot selection
- Payment integration for exam fees

## License

MIT
