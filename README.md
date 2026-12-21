
# CoachMate – Smart Coaching Management System

**Author:** Anjali Dewari  
**Core Philosophy:** *"One Student → One Profile → Complete Academic Record"*

CoachMate is a full-stack web application for coaching institute teachers and administrators managing students across **Classes 6 to 12**. It centralizes student profiles, fee tracking, subject-wise test marks, daily attendance, and Chart.js performance analytics in a single dashboard.

---

### 🛠️Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios, Chart.js (`react-chartjs-2`), Lucide Icons
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`
- **Database:** MongoDB (`mongoose`)

---

### 📂Project Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/db.js          # MongoDB connection via Mongoose
│   │   ├── controllers/          # auth, dashboard, students, fees, marks, attendance
│   │   ├── db/
│   │   │   └── seed.js           # Sample seed data (demo teacher + 8 students)
│   │   ├── middleware/auth.js    # JWT authentication middleware
│   │   ├── models/               # Teacher, Student, FeePayment, Mark, Attendance
│   │   ├── routes/               # Express REST API routes
│   │   └── server.js             # Express entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/axios.js          # Axios instance with JWT interceptor
│   │   ├── components/           # Layout, ProtectedRoute, StatCard
│   │   ├── context/              # AuthContext, ToastContext
│   │   └── pages/                # Login, Dashboard, Students, StudentProfile, Fees, Marks, Attendance
│   └── package.json
└── docker-compose.yml            # Local MongoDB 7 container
```

---

### Setup & Running Locally

### 1. Start MongoDB

**Option A — Using Docker Compose:**
```bash
docker compose up -d
```

**Option B — Local MongoDB / MongoDB Atlas:**
Start MongoDB locally on port `27017` or update `MONGODB_URI` in `backend/.env`.

### 2. Configure & Initialize Backend

```bash
cd backend
Copy-Item .env.example .env   # On macOS/Linux: cp .env.example .env
npm install
npm run db:seed               # Seeds demo teacher + 8 sample students
npm run dev                   # Starts API server on http://localhost:5000
```

Verify health endpoint: `GET http://localhost:5000/api/health` → `200 OK` with `{"status":"ok","database":"connected"}`.

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev                   # Starts Vite dev server on http://localhost:5173
```

---

### Demo Credentials

- **Email:** `anjali@coachmate.edu`
- **Password:** `teacher123`

---

### Implemented API Endpoints

- `GET /api/health` — Database & API health check
- `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`
- `GET /api/dashboard/summary` — KPI metrics, class-wise performance, and recent activity
- `GET /api/students`, `POST /api/students`, `GET /api/students/:id`, `PUT /api/students/:id`, `DELETE /api/students/:id`
- `GET /api/fees`, `POST /api/fees`
- `GET /api/marks`, `POST /api/marks`, `PUT /api/marks/:id`, `DELETE /api/marks/:id`
- `GET /api/attendance`, `POST /api/attendance` (supports single & bulk class-wise marking)
