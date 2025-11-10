# Campus360 Project Report

| Student Name | Branch | Roll Number | Institution |
|--------------|--------|-------------|-------------|
| Anil Kumar Peddabayi | CSE (AI & ML) | 23915A6606 | Vidya Jyothi Institute of Technology, Hyderabad (VJIT) |

![VJIT Logo](public/vjit-logo.png)

> This document summarizes the Campus360 College Management System for presentation and PDF export.

## 1. Executive Summary
Campus360 is a web-based college management platform unifying student information, attendance tracking, feedback collection, announcements, faculty course management and an optional marks module. It leverages a React/Next.js frontend and a Spring Boot REST backend backed by MySQL with Hibernate ORM.

## 2. Objectives
- Centralize academic operational data.
- Simplify daily faculty workflows (attendance & marks).
- Provide students self-service access to attendance, announcements, feedback.
- Enable admin oversight of users, courses, and communication.

## 3. Technology Stack
| Layer | Tech |
|-------|------|
| Frontend | Next.js (React), TypeScript, TailwindCSS, shadcn/ui, Recharts |
| Backend | Spring Boot 3.x, Spring Security (JWT), Spring MVC REST |
| Persistence | Hibernate / JPA |
| Database | MySQL 8.x |
| Auth | JWT Tokens + BCrypt Passwords |

## 4. System Architecture
```
React/Next.js (UI & Routing)
        ↓ REST (JSON, JWT)
Spring Boot (Controllers + Services + Security)
        ↓
Hibernate / JPA (ORM)
        ↓
MySQL (Relational Data)
```

## 5. Core Modules
| Module | Description | Primary Users |
|--------|-------------|---------------|
| Student Info | Profiles with roll, department, year, semester | Admin, Faculty, Student |
| Attendance | Daily presence, per-course percentages | Faculty, Student, Admin |
| Feedback | Course & faculty feedback, ratings | Student, Faculty, Admin |
| Faculty Management | Course assignments & roster views | Admin, Faculty |
| Announcements | Campus or targeted notices | Admin, Faculty (limited) |
| Marks (Optional) | Mid Exams, Semester, Lab grading | Faculty, Student, Admin |

## 6. Roles & Permissions
| Role | Key Actions |
|------|-------------|
| Student | View profile, attendance, announcements, submit feedback, view marks (if enabled) |
| Faculty | Mark attendance, enter marks, view assigned courses, see feedback, announcements |
| Admin | Manage users/courses, publish announcements, view all data, analytics groundwork |

## 7. Data Model Overview
Entities: User, Student, Faculty, Course, Enrollment, Attendance, Feedback, Announcement, Grade (optional). Relationships include one-to-one (User↔Student/Faculty), one-to-many (Faculty→Courses), many-to-many (Student↔Courses via Enrollment), and one-to-many (Student→Attendance/Feedback/Grades).

## 8. Attendance Logic
- Status Values: Present, Absent, Late, Excused.
- Percentage = PresentSessions ÷ TotalSessions × 100.
- Faculty marking updates Student dashboard instantly (local front-end or persisted endpoints).

## 9. Marks / Grade Logic (Optional Module)
- Exam Types: MID1, MID2, SEMESTER, LAB.
- Letter Grades: A+, A, B+, B, C, D, F mapped to grade points (10→0).
- Autosave on blur + bulk save.
- Unique constraint: (student, course, examType).

## 10. Feedback Flow
Students submit course/faculty feedback with rating (1–5) and comments; faculty may review aggregated feedback (if exposed); admin can audit system-wide quality indicators.

## 11. Announcements
- Types: General, Urgent, Event, Exam, Holiday.
- Target Audience: All / Students / Faculty / Department-specific.
- Role restrictions: Creation typically Admin; optional faculty creation enabled.

## 12. Security Features
- JWT token-based authentication, 24h expiry (configurable).
- BCrypt hashed passwords.
- Role-based access with @PreAuthorize annotations.
- CORS configured for frontend origin.
- Hibernate prevents SQL injection; structured validation reduces attack surface.

## 13. Key API Endpoints (Representative Subset)
Authentication:
```
POST /api/auth/login
GET  /api/auth/me
```
Students:
```
GET /api/students
GET /api/students/{id}
GET /api/students/roll/{rollNumber}
```
Courses & Faculty:
```
GET /api/courses/faculty/{facultyId}
```
Attendance:
```
GET  /api/attendance/student/{studentId}
GET  /api/attendance/course/{courseId}
POST /api/attendance
```
Announcements:
```
GET  /api/announcements
POST /api/announcements (role-permitted)
```
Marks (Optional):
```
GET  /api/grades/course/{courseId}
POST /api/grades
PUT  /api/grades/{id}
```
Feedback:
```
POST /api/feedback
GET  /api/feedback/course/{courseId}
```

## 14. Local Setup (Summary)
Backend:
```powershell
cd backend
./mvnw.cmd spring-boot:run
```
Frontend:
```powershell
npm install
npm run dev
```
Sample Data:
```powershell
mysql -u root -p studentdb < backend/db/sample-data.sql
```

## 15. Test Credentials
```
Admin:   admin / password123
Faculty: dr.kumar / password123
Student: john.doe / password123
```

## 16. Faculty Daily Use Case Example
1. Login → Dashboard overview.
2. Select Course → Mark Attendance.
3. (Optional) Enter Marks for MID1.
4. Check Announcements.
5. Review Feedback summary.

## 17. Performance & Scaling Considerations
- Horizontal scaling via stateless REST and external DB.
- Add caching layer (Redis) for frequent lookups (students/courses) in larger deployments.
- Potential for microservice extraction (attendance/grades) if load grows.

## 18. Future Enhancements
- Automated notifications (email/SMS).
- Analytics dashboards (attendance trends, performance distributions).
- Parent portal & mobile app (React Native).
- Timetable & library management modules.
- Role‑scoped PDF/Excel report generation.

## 19. Quality & Maintainability
- Separation of concerns: Controller → Service → Repository.
- DTO usage reduces overexposure of entities.
- Unique constraints prevent duplicate grade entries.
- Consistent naming (Campus360, optional Marks module).

## 20. Risks / Mitigations
| Risk | Mitigation |
|------|------------|
| Inconsistent roll numbers | Endpoint /api/students/roll/{roll} for authoritative lookup |
| Attendance data drift | Enforce single daily record per student/course/date |
| Unauthorized access | JWT + RBAC + method security |
| Data growth performance | Index FK columns; introduce caching later |

## 21. Summary
Campus360 delivers a modern, modular academic management experience emphasizing clarity for faculty operations and transparency for students. Built on proven frameworks (React, Spring Boot, Hibernate), it is secure, extensible, and ready for incremental feature growth.

---
Prepared by: **Anil Kumar Peddabayi (Roll: 23915A6606, CSE AI&ML, VJIT)**
Date: {{DATE}}

> Replace `{{DATE}}` with the presentation date before exporting to PDF.

### PDF Export Tips
1. Open this file in VS Code Markdown Preview (Ctrl+Shift+V).
2. Use a Markdown to PDF extension (e.g., "Markdown PDF") or browser print dialog.
3. Ensure the logo file `public/vjit-logo.png` exists; if not, copy provided logo image into `public/` and rename.
4. Replace `{{DATE}}` above with today’s date.
5. Print with A4, margins Normal, enable background graphics.
