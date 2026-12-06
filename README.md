# College Notice Board

A full-stack web application designed to digitize the traditional college department notice board. Students and teachers can browse, search, filter, and download official announcements through dedicated read-only portals without logging in, while an authorized administrator manages notices, schedules, attachments, and pinning through a JWT-protected dashboard.

---

## Architecture Overview

The project is split into three independent top-level directories so the frontend, backend, and database can be developed locally and later containerized separately using Docker, Kubernetes, and Ansible:

- **`frontend/`** — React 18 + Vite + Bootstrap 5 + Axios + React Router DOM single-page application.
- **`backend/`** — Node.js + Express.js REST API following the MVC pattern (`config`, `models`, `controllers`, `routes`, `middleware`, `services`) with JWT authentication, `bcryptjs` password hashing, `multer` file uploads, and `mysql2` parameterized SQL queries.
- **`database/`** — MySQL relational schema (`schema.sql`) for the `college_notice_board` database.

### Access Portals & Visibility Rules

| Portal | Login Required | Permissions | Visibility Rules |
| --- | --- | --- | --- |
| **Student Portal** (`/student`) | No | Read-only | Published, within publish/expiry dates, audience `Students` or `Everyone` |
| **Teacher Portal** (`/teacher`) | No | Read-only | Published, within publish/expiry dates, audience `Teachers` or `Everyone` |
| **Admin Portal** (`/admin/login`) | Yes (JWT) | Full CRUD + Publish + Pin | Views and manages all notices (published, draft, scheduled, expired) |

- **Department Visibility:** Selecting a specific department shows notices for that department **plus** `College-Wide` announcements.
- **Drafts & Expired Notices:** Never returned by public APIs or displayed in public portals.

---

## Folder Structure

```text
NoticeBoard/
├── backend/
│   ├── config/
│   │   ├── constants.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── noticeController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── adminModel.js
│   │   └── noticeModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── noticeRoutes.js
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── services/
│   │   ├── storageService.js
│   │   └── tokenBlacklistService.js
│   ├── uploads/
│   │   └── .gitkeep
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── database/
│   └── schema.sql
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminSidebar.jsx
│   │   │   ├── CategoryFilter.jsx
│   │   │   ├── DepartmentFilter.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── NoticeCard.jsx
│   │   │   ├── NoticeForm.jsx
│   │   │   ├── NoticeList.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── PublicNoticeBoard.jsx
│   │   │   └── SearchBar.jsx
│   │   ├── constants/
│   │   │   └── noticeConstants.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── CreateNotice.jsx
│   │   │   ├── EditNotice.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── NotFound.jsx
│   │   │   ├── NoticeDetails.jsx
│   │   │   ├── StudentPortal.jsx
│   │   │   └── TeacherPortal.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   └── noticeService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Database Schema

Database name: `college_notice_board`

1. **`admin`**
   - `admin_id` (`INT`, Primary Key, Auto Increment)
   - `username` (`VARCHAR(50)`, Unique, Not Null)
   - `email` (`VARCHAR(100)`, Unique, Not Null)
   - `password` (`VARCHAR(255)`, bcrypt hash, Not Null)
   - `created_at` (`TIMESTAMP`)

2. **`notices`**
   - `notice_id` (`INT`, Primary Key, Auto Increment)
   - `title` (`VARCHAR(255)`, Not Null)
   - `description` (`TEXT`, Not Null)
   - `category` (`ENUM('Examination', 'Placement', 'Events', 'Workshops', 'Holidays', 'Academic announcements', 'General announcements')`)
   - `audience` (`ENUM('Students', 'Teachers', 'Everyone')`)
   - `department` (`VARCHAR(100)`)
   - `attachment_path` (`VARCHAR(500)`, Nullable)
   - `created_at`, `updated_at` (`TIMESTAMP`)
   - `publish_date`, `expiry_date` (`DATE`, Not Null)
   - `status` (`ENUM('draft', 'published')`)
   - `is_pinned` (`TINYINT(1)`)
   - `created_by` (`INT`, Foreign Key -> `admin.admin_id`)

---

## REST API Endpoints

### Health
- `GET /api/health` — Checks API and MySQL database connectivity.

### Authentication (`/api/auth`)
- `POST /api/auth/login` — Authenticate admin using `identifier` (username or email) and `password`. Returns JWT + admin profile.
- `POST /api/auth/logout` — Protected. Revokes the active JWT on the server.
- `GET /api/auth/me` — Protected. Returns current authenticated admin details.

### Notices (`/api/notices`)
- `GET /api/notices` — Public. All active, published, non-expired notices (supports `search`, `category`, `department`, `pinned`, `page`, `limit`).
- `GET /api/notices/student` — Public. Active notices for `Students` and `Everyone`.
- `GET /api/notices/teacher` — Public. Active notices for `Teachers` and `Everyone`.
- `GET /api/notices/:id` — Public. Single active published notice details.
- `GET /api/notices/:id/attachment` — Streams or downloads (`?download=1`) attached PDF/image.
- `GET /api/notices/admin/all` — Protected. All notices (including drafts, scheduled, expired) with filters.
- `GET /api/notices/admin/stats` — Protected. Summary counts (`total`, `published`, `drafts`, `expired`, `scheduled`, `pinned`).
- `GET /api/notices/admin/:id` — Protected. Single notice details for editing regardless of status/expiry.
- `POST /api/notices` — Protected. Create notice (`multipart/form-data`, optional `attachment` PDF/JPG/JPEG/PNG up to 5 MB).
- `PUT /api/notices/:id` — Protected. Update notice and/or replace/remove attachment.
- `DELETE /api/notices/:id` — Protected. Delete notice and its stored attachment.
- `PATCH /api/notices/:id/publish` — Protected. Publish or move notice to draft.
- `PATCH /api/notices/:id/pin` — Protected. Pin or unpin notice.

---

## Setup & Execution Instructions

### Prerequisites
- Node.js (v18+ or v22+) and npm
- MySQL Server (running on `localhost:3306` or configured host)

### 1. Database Setup
Run the schema script in MySQL:
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
```
Edit `backend/.env` with your MySQL password, a strong `JWT_SECRET`, and initial `SEED_ADMIN_*` credentials.

Create the initial admin account:
```bash
npm run seed:admin
```

Start the backend server:
```bash
npm run dev
```
The API runs on `http://localhost:5000`.

### 3. Frontend Setup
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Future DevOps Roadmap (Next Stage)
Once the standalone application is verified locally:
1. **Docker & Docker Compose:** Containerize `frontend/`, `backend/`, and MySQL with named volumes for MySQL data and `backend/uploads/`.
2. **Kubernetes:** Deployments, Services, ConfigMaps, Secrets, and PersistentVolumeClaims.
3. **Ansible:** Inventory and playbooks to automate deployment and Kubernetes manifest application.
