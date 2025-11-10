# Campus360 – Faculty Overview (One Page)

> Share this document with faculty members to understand what Campus360 provides and how they will use it daily.

## 1. What Is Campus360?
Campus360 is a college management platform integrating a React/Next.js dashboard with a Spring Boot REST backend and a MySQL database. It centralizes student information, attendance tracking, feedback collection, announcements, and (optionally) marks/grades entry.

## 2. Core Modules
- Student Information: Profiles with roll number, department, year, semester.
- Attendance: Daily marking, course-wise percentages.
- Feedback: Students submit course & faculty feedback.
- Faculty Management: Faculty assigned to courses.
- Announcements: Admin (and authorized faculty) publish campus-wide or targeted notices.
- (Optional) Marks: Enter and view Mid exams, Semester, Lab marks.

## 3. Roles & Capabilities
| Role | Capabilities |
|------|--------------|
| Student | View profile, attendance, announcements, submit feedback, (view marks if enabled) |
| Faculty | View assigned courses, mark attendance, enter marks (optional), view feedback, see announcements |
| Admin | Manage users & courses, create announcements, view all attendance/feedback, system oversight |

## 4. Daily Faculty Workflow
1. Login via web portal (http://localhost:3000 / deployed URL).  
2. Navigate to “Courses” to review assigned subjects.  
3. Open “Attendance” or “Mark Attendance” tab to record daily presence.  
4. (Optional) Open “Marks” tab to record exam scores; autosave or bulk save.  
5. Check “Announcements” for institutional updates.  
6. Review “Feedback” (if exposed) to gauge student input.  

## 5. System Architecture (Simplified)
Frontend (React/Next.js) → REST JSON over HTTP → Spring Boot (Spring MVC + Security) → Hibernate/JPA → MySQL

## 6. Technology Snapshot
- Frontend: Next.js (React), TypeScript, TailwindCSS, shadcn/ui, Recharts.
- Backend: Spring Boot 3.x, Spring Security (JWT), Hibernate/JPA, Maven.
- Database: MySQL 8.x.
- Auth: JWT tokens, role-based access control.

## 7. Key API Endpoints (Faculty-Relevant)
Attendance:
```
GET  /api/attendance/student/{studentId}
GET  /api/attendance/course/{courseId}
POST /api/attendance            (mark)
PUT  /api/attendance/{id}       (update)
```
Courses:
```
GET  /api/courses/faculty/{facultyId}
```
Announcements:
```
GET  /api/announcements
POST /api/announcements (if faculty role permitted)
```
Marks (optional):
```
GET  /api/grades/course/{courseId}
POST /api/grades
PUT  /api/grades/{id}
```
Students:
```
GET  /api/students
GET  /api/students/roll/{rollNumber}
```
Auth:
```
POST /api/auth/login
GET  /api/auth/me
```

## 8. Data Model (Essential Entities)
- Student (id, rollNumber, firstName, lastName, email, department, year, semester)
- Faculty (id, name, email, department)
- Course (id, courseCode, courseName, department)
- Attendance (id, student, course, date, status)
- Announcement (id, title, content, type, audience, createdAt)
- Grade (optional) (id, student, course, examType, marksObtained, totalMarks, letterGrade, gradePoint)
- Feedback (id, student, course/faculty, rating, comments)

## 9. Attendance Status & Percentages
- Status values: Present, Absent, Late, Excused.
- Percentage = (PresentSessions / TotalSessions) × 100.
- Faculty marks → Student dashboard reflects aggregate.

## 10. Marks / Grade Logic (Optional)
- Exam Types: MID1, MID2, SEMESTER, LAB.
- Letter Grades: A+, A, B+, B, C, D, F mapped to grade points (10..0).
- Autosave per row on blur; bulk “Save All” option.

## 11. Security Overview
- JWT token issued at login; stored client-side.
- Role-based endpoint protection with @PreAuthorize.
- Passwords hashed using BCrypt.
- CORS configured for frontend origin.

## 12. Sample Faculty Use Case
“Dr. Rao logs in, selects ‘DL – Deep Learning’, opens Mark Attendance, marks today’s students Present/Absent, saves. Checks announcements for exam schedule, then enters Mid-1 marks for roll numbers where evaluation completed.”

## 13. Quick Start (Local)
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

## 14. Test Credentials
```
Admin:   admin / password123
Faculty: dr.kumar / password123
Student: john.doe / password123
```

## 15. Faculty Tips
- Always refresh Marks tab after bulk save.
- If a student’s marks don’t appear, verify the roll number via /api/students/roll/{roll}.
- Use browser DevTools Network tab to confirm POST/PUT responses are 200.
- Keep marks entry consistent in examType casing (UI enforces uppercase when saving).

## 16. Optional Enhancements For Faculty
- Export attendance as CSV.
- Automated grade distribution charts.
- In-app notifications for new announcements.
- Per-course feedback sentiment summary.

## 17. Support Path
1. Check this document.
2. Look at `PROJECT-DOCUMENTATION.md` for full system detail.
3. Review backend logs (Spring Boot console) for errors.
4. Inspect Network tab for failing API calls.
5. Escalate to admin with exact endpoint + status code.

## 18. Glossary
- REST: Representational State Transfer – stateless JSON APIs.
- JWT: JSON Web Token – signed token proving identity & role.
- ORM: Object–Relational Mapping (Hibernate) – maps Java classes to DB tables.
- Roll Number: Unique academic identifier for a student.

---
Campus360 streamlines faculty tasks—attendance and (optionally) marks—while providing transparency through announcements and feedback. This single page is sufficient for onboarding faculty into daily usage.