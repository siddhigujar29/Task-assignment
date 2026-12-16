# TaskFlow — Simple Task Manager

TaskFlow is a task management web app built with **React**, **CodeIgniter 4 (PHP)**, and **MySQL**.

---

## What This App Does

- **Sign Up & Sign In:** Users can create an account and log in safely (passwords are saved as hashes using `password_hash()`).
- **Login Protection (JWT):** Every task and user API needs a valid login token (`401` error if not logged in).
- **Two User Roles:**
  - **User:** Can see, add, edit, and delete **only their own** tasks.
  - **Admin:** Can see and manage **everyone's tasks**, edit or delete users, and check **Audit Logs**.
- **Protected Pages:** If you are not logged in, React sends you back to the Sign In page. Regular users do not see Admin menus.
- **Logout & Reset Password:** Users can log out (with a confirmation popup) and reset forgotten passwords.
- **Mobile Friendly:** Shows tasks, users, and logs as neat cards on phone screens.

---

## Main Folders

- `src/` — React pages (Sign In, Sign Up, Dashboard, Task & User popups).
- `api/` — CodeIgniter 4 PHP API (auth, tasks, users, audit logs).
- `api/database.sql` — All MySQL tables and sample data.
- `api/DATABASE_DESIGN.md` — Database diagram, index notes, and query speed checks.

---

## API List

### Open Routes (No Login Needed)
- `POST /api/auth/register` — Create a new user account
- `POST /api/auth/login` — Log in and get tokens
- `POST /api/auth/refresh` — Get a new login token when the old one expires
- `POST /api/auth/forgot-password` — Ask for a password reset token
- `POST /api/auth/reset-password` — Save a new password

### Logged-In User Routes
- `GET /api/auth/me` — Get current user info
- `POST /api/auth/logout` — Log out and block old tokens
- `GET /api/tasks` — Get tasks (User gets own tasks; Admin gets all tasks)
- `POST /api/tasks` — Add a new task
- `PUT /api/tasks/{id}` — Edit a task
- `PATCH /api/tasks/{id}/status` — Change task status (`To Do`, `In Progress`, `Completed`)
- `DELETE /api/tasks/{id}` — Delete a task

### Admin-Only Routes (`403` for Regular Users)
- `GET /api/users` — View all users and their task counts
- `PUT /api/users/{id}` — Edit a user's name, email, or role
- `DELETE /api/users/{id}` — Remove a user
- `GET /api/audit-logs` — See what changes Admins made

---

## How to Run on Your Computer (XAMPP)

1. Open **XAMPP** and start **Apache** and **MySQL**.
2. Open **phpMyAdmin** (`http://localhost/phpmyadmin`) and import [api/database.sql](api/database.sql).
   - Sample login in `database.sql`: `siddhi@taskflow.com` // password:`Admin@taskass123`. (Admin) or `neha@taskflow.com` (User), default seed password: `Neha@123`.
3. Check `api/.env` for your database name (`taskflow_db`), user (`root`), and `jwt.secret`.
4. Open a terminal in the project folder and run:
   ```bash
   npm install
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser.

---

## Live Deployment (What We Used)

This project is deployed across three free services:

- **Frontend (React + Vite) on Vercel:** https://task-assignment-smoky.vercel.app

- **Backend API (CodeIgniter 4 + PHP 8.2) on Render:** https://task-assignment-hnba.onrender.com

- **MySQL 8 Database on Filess.io:** `taskflow_db_journeylot`

### 1. Database — Filess.io (MySQL 8)
- Created a free shared **MySQL 8** database on **Filess.io** (`panel.filess.io`).
- Opened the **Web Client** (`client.filess.io`) and ran the SQL script to create all tables (`roles`, `users`, `tasks`, `refresh_tokens`, `password_resets`, `audit_logs`) and sample records.

### 2. Backend API — Render (Docker Web Service)
- Connected the GitHub repository to **Render** as a **Web Service**:
  - **Root Directory:** `api`
  - **Language / Runtime:** `Docker` (uses [api/Dockerfile](api/Dockerfile) with `php:8.2-apache`, `intl`, `mysqli`, `pdo_mysql`, and `mod_rewrite`)
  - **Instance Type:** `Free`
- Added these **Environment Variables** inside Render (so passwords and keys stay private):
  - `CI_ENVIRONMENT`: `production`
  - `APP_BASE_URL`: `https://task-assignment-hnba.onrender.com/`
  - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_SSL`: connection details from Filess.io (`DB_SSL` set to `false`)
  - `JWT_SECRET`: random secret string used to sign JWT login tokens
  - `CORS_ALLOWED_ORIGINS`: `https://task-assignment-smoky.vercel.app`

### 3. Frontend — Vercel
- Added [.vercelignore](.vercelignore) so Vercel ignores the PHP `api/` folder during frontend builds.
- Added [vercel.json](vercel.json) so refreshing routes like `/signin`, `/signup`, or `/dashboard` works without a 404 error.
- Added this Environment Variable in **Vercel -> Settings -> Environment Variables** (Type: `Config`):
  - `VITE_API_URL`: `https://task-assignment-hnba.onrender.com/api`
- Redeployed the app on Vercel so the live React site talks to the live Render API.


