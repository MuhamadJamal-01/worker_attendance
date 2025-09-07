Attendance System v2
====================

What's new (per your request):
- Export to PDF (client-side using jsPDF + autoTable)
- Day names clearly shown (Saturday → Thursday)
- Notes per worker per day
- Attendance statuses: Present / Absent / Late
- Worker profile fields: name, role, start date, employment type
- Beautiful Tailwind-based UI (responsive)
- Backend (Node + SQLite) for persistent, long-term storage
- Admin account for protected edits (default: admin / admin123) - change password after first run

Quick start - Frontend only (no server):
1. Open frontend/index.html in a browser.
2. Works offline; data stored locally in browser localStorage (not as permanent as DB).

Run backend (recommended for long-term safety):
1. Install Node.js (v18+)
2. cd backend
3. npm install
4. node server.js
5. Open browser at http://localhost:4000  (frontend is served statically by backend)

API endpoints (backend):
- GET /api/workers
- POST /api/workers  { id, name, role, start_date, employment }
- DELETE /api/workers/:id
- GET /api/attendance?start=YYYY-MM-DD&end=YYYY-MM-DD
- POST /api/attendance { worker_id, date, status, note }
- POST /api/admin/login { username, password }

Security notes:
- Backend stores data in SQLite database file 'attendance_v2.db' under backend/.
- Admin password stored in DB for demo purposes; change the password in DB or extend with hashed passwords for production.
- For production, serve over HTTPS and use proper password hashing and auth tokens.

Files included:
- frontend/index.html  (single-file UI using Tailwind + jsPDF)
- backend/             (Node + Express backend with SQLite)
- README.md

Generated on: 2025-09-07T20:14:36.902577 UTC
