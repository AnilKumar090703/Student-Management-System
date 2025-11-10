# Student Management System - Backend Setup Guide

## Overview
Complete Spring Boot backend for Student Management System with MySQL database integration.

## Prerequisites
- **Java 17** or higher
- **Maven** 3.6+
- **MySQL** 8.0+
- **Git** (optional)

## Database Setup

### 1. Install and Start MySQL
Make sure MySQL is running on your system.

### 2. Create Database
Run the following commands in MySQL:

```sql
CREATE DATABASE IF NOT EXISTS `studentdb` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create a user (optional, for better security)
CREATE USER IF NOT EXISTS 'student_app'@'localhost' IDENTIFIED BY 'student_pass';
GRANT ALL PRIVILEGES ON `studentdb`.* TO 'student_app'@'localhost';
FLUSH PRIVILEGES;
```

Or simply run the provided script:
```bash
cd backend
mysql -u root -p < db/init.sql
```

### 3. Configure Database Connection
Edit `backend/src/main/resources/application.properties`:

```properties
# Update these values according to your MySQL setup
spring.datasource.url=jdbc:mysql://localhost:3306/studentdb
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```

## Building and Running

### Method 1: Using Maven Wrapper (Recommended)

**Windows (PowerShell):**
```powershell
cd backend
.\mvnw.cmd clean install
.\mvnw.cmd spring-boot:run
```

**Linux/Mac:**
```bash
cd backend
./mvnw clean install
./mvnw spring-boot:run
```

### Method 2: Using System Maven

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The backend will start on **http://localhost:8080**

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user info

### Students
- `GET /api/students` - Get all students (Admin/Faculty)
- `GET /api/students/{id}` - Get student by ID
- `GET /api/students/roll/{rollNumber}` - Get student by roll number
- `PUT /api/students/{id}` - Update student
- `DELETE /api/students/{id}` - Deactivate student (Admin)

### Courses
- `GET /api/courses` - Get all active courses
- `GET /api/courses/{id}` - Get course by ID
- `GET /api/courses/department/{dept}` - Get courses by department
- `POST /api/courses` - Create course (Admin)
- `PUT /api/courses/{id}` - Update course (Admin)
- `DELETE /api/courses/{id}` - Deactivate course (Admin)

### Attendance
- `GET /api/attendance/student/{studentId}` - Get student's attendance
- `GET /api/attendance/course/{courseId}` - Get course attendance
- `GET /api/attendance/student/{studentId}/course/{courseId}/percentage` - Get attendance percentage
- `POST /api/attendance` - Mark attendance (Faculty)
- `PUT /api/attendance/{id}` - Update attendance (Faculty)

### Grades
- `GET /api/grades/student/{studentId}` - Get student's grades
- `GET /api/grades/course/{courseId}` - Get course grades
- `POST /api/grades` - Add grade (Faculty)
- `PUT /api/grades/{id}` - Update grade (Faculty)

### Feedback
- `GET /api/feedback` - Get all feedback (Admin/Faculty)
- `GET /api/feedback/student/{studentId}` - Get student's feedback
- `GET /api/feedback/course/{courseId}` - Get course feedback
- `POST /api/feedback` - Submit feedback (Student)

### Announcements
- `GET /api/announcements` - Get all active announcements
- `GET /api/announcements/{id}` - Get announcement by ID
- `POST /api/announcements` - Create announcement (Admin)
- `PUT /api/announcements/{id}` - Update announcement (Admin)
- `DELETE /api/announcements/{id}` - Deactivate announcement (Admin)

## Testing the API

### 1. Register a New User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john.doe",
    "password": "password123",
    "email": "john@example.com",
    "role": "STUDENT",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "1234567890",
    "rollNumber": "23915A6606",
    "department": "CSE",
    "course": "CSE (AI & ML)",
    "year": 3,
    "semester": "VI"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john.doe",
    "password": "password123"
  }'
```

Save the token from the response.

### 3. Use Authenticated Endpoints

```bash
curl -X GET http://localhost:8080/api/students \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

## Database Schema

The system automatically creates the following tables:
- `users` - User accounts (Student, Faculty, Admin)
- `students` - Student profiles
- `faculty` - Faculty profiles
- `courses` - Course information
- `enrollments` - Student course enrollments
- `attendance` - Attendance records
- `grades` - Grade records
- `feedback` - Student feedback
- `announcements` - System announcements

## Security

- JWT-based authentication
- Role-based access control (RBAC)
- Password encryption using BCrypt
- CORS enabled for frontend integration

## Default Configuration

- **Server Port:** 8080
- **Database:** MySQL (studentdb)
- **JWT Expiration:** 24 hours
- **CORS Origin:** http://localhost:3000 (configurable)

## Connecting Frontend

Update your Next.js frontend to use the backend API:

1. Make sure backend is running on `http://localhost:8080`
2. Frontend should make API calls to this URL
3. Include JWT token in Authorization header for protected routes

Example fetch from frontend:
```javascript
const response = await fetch('http://localhost:8080/api/students', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check username/password in `application.properties`
- Ensure database `studentdb` exists

### Port Already in Use
Change the port in `application.properties`:
```properties
server.port=8081
```

### Build Failures
- Ensure Java 17+ is installed: `java -version`
- Clear Maven cache: `mvn clean`
- Re-download dependencies: `mvn clean install -U`

## Development

### Hot Reload
The project includes Spring Boot DevTools for automatic restart on code changes.

### Logging
Check logs in console for debugging. Modify log levels in `application.properties`:
```properties
logging.level.com.studentmgmt=DEBUG
```

## Next Steps

1. ✅ Database setup complete
2. ✅ Backend running
3. 🔄 Connect frontend to backend APIs
4. 🔄 Test all features end-to-end
5. 🔄 Deploy to production

## Support

For issues or questions, check:
- Application logs
- MySQL error logs
- Spring Boot documentation: https://spring.io/projects/spring-boot
