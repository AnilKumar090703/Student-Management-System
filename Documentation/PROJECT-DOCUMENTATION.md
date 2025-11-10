# Campus360 – College Management System

## 🎯 Project Overview

Campus360 is a full‑stack College Management System built with a **React (Next.js)** dashboard on the frontend and a **Spring Boot (Spring MVC REST)** backend. Primary modules include:

- Student Information
- Attendance Tracking
- Feedback Collection
- Faculty Management
- Admin: User Management and Announcements

Data is persisted in **MySQL** using **Hibernate/JPA**. The frontend consumes RESTful APIs exposed by the Spring Boot backend.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (React/Next.js)                 │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐   │
│  │  Student │  Faculty │  Admin   │  Auth    │   UI     │   │
│  │Dashboard │Dashboard │Dashboard │Components│Components│   │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘   │
│                           ↕ REST API (HTTP/JSON)             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              API Layer (lib/api.ts)                   │   │
│  │          JWT Authentication & Authorization            │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND (Spring Boot)                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           Spring MVC REST Controllers                 │   │
│  │  Auth│Student│Faculty│Course│Attendance│Grade│etc    │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Service Layer (Business Logic)           │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │        JPA Repositories (Data Access)                 │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │      Hibernate ORM + Spring Data JPA                  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE (MySQL)                          │
│  Tables: users, students, faculty, courses, enrollments,     │
│          attendance, feedback, announcements                 │
└─────────────────────────────────────────────────────────────┘
```

## 📦 Technology Stack

### Frontend
- **Framework**: React (Next.js 14+)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Hooks
- **Routing**: Next.js App Router (React Router–like navigation)
- **HTTP Client**: Fetch API

### Backend
- **Framework**: Spring Boot 3.x (Spring MVC REST)
- **Language**: Java 17
- **Build Tool**: Maven
- **ORM**: Hibernate (JPA)
- **Database**: MySQL 8.0+
- **Authentication**: Spring Security + JWT
- **API**: RESTful Web Services

### Security
- JWT Token-based authentication
- BCrypt password hashing
- Role-based access control (RBAC)
- CORS configuration

## 📂 Project Structure

```
Student Management System/
├── app/                          # Next.js app router
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx                  # Login page
│   ├── admin/                    # Admin routes
│   ├── faculty/                  # Faculty routes
│   └── student/                  # Student routes
├── components/
│   ├── auth/                     # Authentication components
│   │   ├── login-page.tsx
│   │   └── register-page.tsx
│   ├── dashboards/               # Dashboard components
│   │   ├── admin-dashboard.tsx
│   │   ├── faculty-dashboard.tsx
│   │   ├── student-dashboard.tsx
│   │   ├── student-attendance.tsx
│   │   └── student-feedback.tsx
│   ├── navigation/               # Navigation components
│   └── ui/                       # UI components (shadcn/ui)
├── lib/
│   ├── api.ts                    # API service layer
│   └── utils.ts                  # Utility functions
├── backend/
│   ├── src/main/java/com/studentmgmt/backend/
│   │   ├── BackendApplication.java
│   │   ├── model/                # Entity models
│   │   │   ├── User.java
│   │   │   ├── Student.java
│   │   │   ├── Faculty.java
│   │   │   ├── Course.java
│   │   │   ├── Enrollment.java
│   │   │   ├── Attendance.java
│   │   │   ├── Grade.java        # Optional (if marks feature is enabled)
│   │   │   ├── Feedback.java
│   │   │   └── Announcement.java
│   │   ├── repository/           # Data repositories
│   │   │   ├── UserRepository.java
│   │   │   ├── StudentRepository.java
│   │   │   └── ... (all repositories)
│   │   ├── controller/           # REST controllers
│   │   │   ├── AuthController.java
│   │   │   ├── StudentController.java
│   │   │   ├── CourseController.java
│   │   │   ├── AttendanceController.java
│   │   │   ├── GradeController.java
│   │   │   ├── FeedbackController.java
│   │   │   └── AnnouncementController.java
│   │   ├── dto/                  # Data Transfer Objects
│   │   ├── security/             # Security configuration
│   │   │   ├── SecurityConfig.java
│   │   │   ├── JwtUtil.java
│   │   │   └── JwtAuthenticationFilter.java
│   │   └── service/              # Business logic services
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── db/
│   │   ├── init.sql              # Database initialization
│   │   └── sample-data.sql       # Sample test data
│   ├── pom.xml
│   └── README-SETUP.md
└── Documentation files...
```

## 🎭 User Roles & Permissions

### Student
- View personal profile
- View enrolled courses
- Check attendance records
- Submit feedback
- View announcements

### Faculty
- View assigned courses
- Mark attendance for students
- Enter/update grades
- View student lists per course
- View feedback (related to their courses)
- View announcements

### Admin
- Manage all users (Students, Faculty, Admins)
- Manage courses
- Create/edit/delete announcements
- View all attendance records
- View all grades
- View all feedback
- System-wide analytics

## 🔑 Key Features

### 1. Authentication & Authorization
- Secure login with JWT tokens
- Role-based access control
- Password encryption (BCrypt)
- Token expiration handling
- Session management

### 2. Student Management
- Complete student profiles
- Roll number, department, year, semester
- CGPA tracking
- Guardian information
- Student activation/deactivation

### 3. Course Management
- Course creation and management
- Faculty assignment to courses
- Department-wise organization
- Credit system
- Semester/year tracking

### 4. Attendance System
- Daily attendance marking
- Status: Present, Absent, Late, Excused
- Attendance percentage calculation
- Course-wise attendance tracking
- Date-wise attendance records

### 5. (Optional) Grades & Marks
- If enabled, supports exam types (Mid1, Mid2, Semester/Lab)
- Letter grades (A+, A, B+, etc.) and grade points
- Course-wise grade tracking

### 6. Feedback System
- Student feedback on courses
- Faculty feedback
- General feedback
- Anonymous feedback option
- Rating system (1-5)

### 7. Announcements
- Admin-created announcements
- Type-based (General, Urgent, Event, Exam, Holiday)
- Target audience (All, Students, Faculty, Department-specific)
- Active/inactive status

## 🗄️ Database Schema

### Core Tables
1. **users** - User accounts (all roles)
2. **students** - Student profiles (linked to users)
3. **faculty** - Faculty profiles (linked to users)
4. **courses** - Course information
5. **enrollments** - Student-Course relationships
6. **attendance** - Attendance records
7. **grades** - Grade/marks records (optional)
8. **feedback** - Feedback submissions
9. **announcements** - System announcements

### Key Relationships
- User → Student (One-to-One)
- User → Faculty (One-to-One)
- Faculty → Courses (One-to-Many)
- Student → Enrollments → Courses (Many-to-Many)
- Student → Attendance (One-to-Many)
- Student → Grades (One-to-Many) (optional)
- Student → Feedback (One-to-Many)

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/login       - User login
POST   /api/auth/register    - User registration
GET    /api/auth/me          - Get current user
```

### Students
```
GET    /api/students              - Get all students
GET    /api/students/{id}         - Get student by ID
GET    /api/students/roll/{roll}  - Get by roll number
PUT    /api/students/{id}         - Update student
DELETE /api/students/{id}         - Deactivate student
```

### Courses
```
GET    /api/courses                    - Get all courses
GET    /api/courses/{id}               - Get course by ID
GET    /api/courses/faculty/{id}       - Get faculty courses
POST   /api/courses                    - Create course (Admin)
PUT    /api/courses/{id}               - Update course (Admin)
DELETE /api/courses/{id}               - Deactivate course (Admin)
```

### Attendance
```
GET    /api/attendance/student/{id}                        - Get student attendance
GET    /api/attendance/course/{id}                         - Get course attendance
GET    /api/attendance/student/{sid}/course/{cid}/percentage - Get percentage
POST   /api/attendance                                     - Mark attendance
PUT    /api/attendance/{id}                                - Update attendance
```

### Grades (optional)
```
GET    /api/grades/student/{id}        - Get student grades
GET    /api/grades/course/{id}         - Get course grades
POST   /api/grades                     - Add grade
PUT    /api/grades/{id}                - Update grade
```

### Feedback
```
GET    /api/feedback                   - Get all feedback (Admin/Faculty)
GET    /api/feedback/student/{id}      - Get student feedback
GET    /api/feedback/course/{id}       - Get course feedback
POST   /api/feedback                   - Submit feedback
```

### Announcements
```
GET    /api/announcements              - Get active announcements
GET    /api/announcements/{id}         - Get by ID
POST   /api/announcements              - Create (Admin)
PUT    /api/announcements/{id}         - Update (Admin)
DELETE /api/announcements/{id}         - Deactivate (Admin)
```

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+
- Java 17+
- Maven 3.6+
- MySQL 8.0+

### Backend Setup
```bash
# 1. Create database
mysql -u root -p < backend/db/init.sql

# 2. Configure database in backend/src/main/resources/application.properties

# 3. Build and run
cd backend
./mvnw clean install
./mvnw spring-boot:run
```

### Frontend Setup
```bash
# 1. Install dependencies
npm install  # or pnpm install

# 2. Start development server
npm run dev  # or pnpm dev
```

### Load Sample Data (Optional)
```bash
mysql -u root -p studentdb < backend/db/sample-data.sql
```

## 🧪 Testing

### Test Credentials
```
Admin:    admin / password123
Faculty:  dr.kumar / password123
Student:  john.doe / password123
```

### Testing Checklist
- [ ] User authentication (all roles)
- [ ] Student profile viewing
- [ ] Attendance marking
- [ ] Grade entry
- [ ] Feedback submission
- [ ] Announcement creation
- [ ] Course management
- [ ] User management

## 🔒 Security Features

1. **JWT Authentication**
   - Secure token-based auth
   - Token expiration (24 hours)
   - Refresh token support

2. **Password Security**
   - BCrypt hashing
   - Strong password requirements

3. **Authorization**
   - Role-based access control
   - Method-level security
   - Resource-level permissions

4. **Data Protection**
   - SQL injection prevention (JPA)
   - XSS protection
   - CORS configuration

## 📊 Future Enhancements

- [ ] Email notifications
- [ ] SMS alerts for attendance
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Report generation (PDF/Excel)
- [ ] Timetable management
- [ ] Library management
- [ ] Fee management
- [ ] Online exam system
- [ ] Parent portal

## 🐛 Troubleshooting

See `backend/README-SETUP.md` and `FRONTEND-BACKEND-INTEGRATION.md` for detailed troubleshooting guides.

## 📝 License

This project is for educational purposes.

## 👥 Support

For issues or questions:
1. Check documentation files
2. Review API documentation
3. Check application logs
4. Verify database connections

---

**Note**: Campus360 focuses on the core college modules (student info, attendance, feedback, faculty management, admin users/announcements). The marks module is available as an optional extension and can be enabled as needed.
