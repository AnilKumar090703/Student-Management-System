# API Testing Guide - Student Management System

## 🧪 Testing Your Backend APIs

This guide shows you how to test all backend APIs using **curl** commands (PowerShell), **Postman**, or browser.

## Prerequisites

1. Backend must be running: `cd backend && .\mvnw.cmd spring-boot:run`
2. Database must have sample data: `mysql -u root -p studentdb < backend/db/sample-data.sql`

## Test Flow

### Step 1: Register a New User (Optional)

**PowerShell:**
```powershell
$body = @{
    username = "test.student"
    password = "password123"
    email = "test@example.com"
    role = "STUDENT"
    firstName = "Test"
    lastName = "Student"
    phoneNumber = "1234567890"
    rollNumber = "23915A6608"
    department = "CSE"
    course = "CSE (AI & ML)"
    year = 3
    semester = "VI"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/auth/register" -Method POST -Body $body -ContentType "application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

### Step 2: Login

**PowerShell:**
```powershell
$loginBody = @{
    username = "john.doe"
    password = "password123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"

# Save token for later use
$token = $response.token
Write-Host "Token: $token"
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "id": 3,
  "username": "john.doe",
  "email": "john@school.com",
  "role": "STUDENT",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Step 3: Get Current User Info

**PowerShell:**
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
```

**Expected Response:**
```json
{
  "id": 1,
  "user": {
    "id": 3,
    "username": "john.doe",
    "email": "john@school.com",
    "role": "STUDENT",
    "firstName": "John",
    "lastName": "Doe"
  },
  "rollNumber": "23915A6606",
  "department": "Computer Science",
  "course": "CSE (AI & ML)",
  "year": 3,
  "semester": "VI",
  "cgpa": 8.5
}
```

### Step 4: Get All Courses

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/courses" -Method GET -Headers $headers
```

### Step 5: Get Student Attendance

**PowerShell:**
```powershell
# Replace {studentId} with actual ID from Step 3
$studentId = 1
Invoke-RestMethod -Uri "http://localhost:8080/api/attendance/student/$studentId" -Method GET -Headers $headers
```

### Step 6: Get Attendance Percentage

**PowerShell:**
```powershell
$studentId = 1
$courseId = 1
Invoke-RestMethod -Uri "http://localhost:8080/api/attendance/student/$studentId/course/$courseId/percentage" -Method GET -Headers $headers
```

**Expected Response:**
```json
{
  "studentId": 1,
  "courseId": 1,
  "presentCount": 4,
  "totalCount": 5,
  "percentage": 80.0
}
```

### Step 7: Get Student Grades

**PowerShell:**
```powershell
$studentId = 1
Invoke-RestMethod -Uri "http://localhost:8080/api/grades/student/$studentId" -Method GET -Headers $headers
```

### Step 8: Submit Feedback (Student)

**PowerShell:**
```powershell
$feedbackBody = @{
    courseId = 1
    facultyId = 1
    feedbackType = "COURSE"
    comments = "Excellent teaching and course content!"
    rating = 5
    anonymous = $false
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/feedback" -Method POST -Body $feedbackBody -ContentType "application/json" -Headers $headers
```

### Step 9: Get Announcements

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/announcements" -Method GET -Headers $headers
```

## Faculty Actions

### Login as Faculty

**PowerShell:**
```powershell
$facultyLogin = @{
    username = "dr.kumar"
    password = "password123"
} | ConvertTo-Json

$facultyResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $facultyLogin -ContentType "application/json"
$facultyToken = $facultyResponse.token

$facultyHeaders = @{
    Authorization = "Bearer $facultyToken"
}
```

### Mark Attendance

**PowerShell:**
```powershell
$attendanceBody = @{
    studentId = 1
    courseId = 1
    attendanceDate = (Get-Date -Format "yyyy-MM-dd")
    status = "PRESENT"
    remarks = "On time"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/attendance" -Method POST -Body $attendanceBody -ContentType "application/json" -Headers $facultyHeaders
```

### Add Grade

**PowerShell:**
```powershell
$gradeBody = @{
    studentId = 1
    courseId = 1
    examType = "FINAL"
    marksObtained = 92
    totalMarks = 100
    letterGrade = "A+"
    gradePoint = 10.0
    remarks = "Excellent performance"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/grades" -Method POST -Body $gradeBody -ContentType "application/json" -Headers $facultyHeaders
```

### Get All Students

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/students" -Method GET -Headers $facultyHeaders
```

## Admin Actions

### Login as Admin

**PowerShell:**
```powershell
$adminLogin = @{
    username = "admin"
    password = "password123"
} | ConvertTo-Json

$adminResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $adminLogin -ContentType "application/json"
$adminToken = $adminResponse.token

$adminHeaders = @{
    Authorization = "Bearer $adminToken"
}
```

### Create Announcement

**PowerShell:**
```powershell
$announcementBody = @{
    title = "Important Notice"
    content = "Classes will be held as per regular schedule."
    type = "GENERAL"
    targetAudience = "ALL"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/announcements" -Method POST -Body $announcementBody -ContentType "application/json" -Headers $adminHeaders
```

### Create Course

**PowerShell:**
```powershell
$courseBody = @{
    courseCode = "CS604"
    courseName = "Cloud Computing"
    department = "Computer Science"
    credits = 4
    semester = "VI"
    year = 3
    description = "Introduction to cloud computing concepts"
    faculty = @{
        id = 1
    }
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/courses" -Method POST -Body $courseBody -ContentType "application/json" -Headers $adminHeaders
```

## Using Postman

### Import Collection

1. **Create New Request**
2. **Set URL**: `http://localhost:8080/api/auth/login`
3. **Method**: POST
4. **Body**: Select `raw` and `JSON`
5. **Body Content**:
```json
{
    "username": "john.doe",
    "password": "password123"
}
```
6. **Send** and copy the token from response

### Use Token for Authenticated Requests

1. **Create New Request**
2. **Go to Authorization tab**
3. **Type**: Bearer Token
4. **Token**: Paste the token
5. **URL**: `http://localhost:8080/api/students`
6. **Method**: GET
7. **Send**

### Save as Collection

Save all these requests in a Postman collection for easy reuse.

## Browser Testing (GET requests only)

For simple GET requests, use browser:

```
http://localhost:8080/api/courses
http://localhost:8080/api/announcements
```

Note: You'll need to login first and set the token in browser storage for authenticated requests.

## Quick Test Script

Save this as `test-api.ps1`:

```powershell
# Quick API Test Script
Write-Host "Testing Student Management System APIs" -ForegroundColor Cyan

# 1. Login
Write-Host "`n[1] Testing Login..." -ForegroundColor Yellow
$loginBody = @{
    username = "john.doe"
    password = "password123"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    Write-Host "✓ Login successful! Token received." -ForegroundColor Green
    $token = $response.token
    $headers = @{ Authorization = "Bearer $token" }
} catch {
    Write-Host "✗ Login failed!" -ForegroundColor Red
    exit
}

# 2. Get Current User
Write-Host "`n[2] Testing Get Current User..." -ForegroundColor Yellow
try {
    $user = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
    Write-Host "✓ User: $($user.user.firstName) $($user.user.lastName) - Roll: $($user.rollNumber)" -ForegroundColor Green
} catch {
    Write-Host "✗ Get user failed!" -ForegroundColor Red
}

# 3. Get Courses
Write-Host "`n[3] Testing Get Courses..." -ForegroundColor Yellow
try {
    $courses = Invoke-RestMethod -Uri "http://localhost:8080/api/courses" -Method GET -Headers $headers
    Write-Host "✓ Found $($courses.Count) courses" -ForegroundColor Green
} catch {
    Write-Host "✗ Get courses failed!" -ForegroundColor Red
}

# 4. Get Attendance
Write-Host "`n[4] Testing Get Attendance..." -ForegroundColor Yellow
try {
    $attendance = Invoke-RestMethod -Uri "http://localhost:8080/api/attendance/student/$($user.id)" -Method GET -Headers $headers
    Write-Host "✓ Found $($attendance.Count) attendance records" -ForegroundColor Green
} catch {
    Write-Host "✗ Get attendance failed!" -ForegroundColor Red
}

# 5. Get Grades
Write-Host "`n[5] Testing Get Grades..." -ForegroundColor Yellow
try {
    $grades = Invoke-RestMethod -Uri "http://localhost:8080/api/grades/student/$($user.id)" -Method GET -Headers $headers
    Write-Host "✓ Found $($grades.Count) grade records" -ForegroundColor Green
} catch {
    Write-Host "✗ Get grades failed!" -ForegroundColor Red
}

# 6. Get Announcements
Write-Host "`n[6] Testing Get Announcements..." -ForegroundColor Yellow
try {
    $announcements = Invoke-RestMethod -Uri "http://localhost:8080/api/announcements" -Method GET -Headers $headers
    Write-Host "✓ Found $($announcements.Count) announcements" -ForegroundColor Green
} catch {
    Write-Host "✗ Get announcements failed!" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "All Tests Completed!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
```

Run: `.\test-api.ps1`

## Common Issues

### Issue: 401 Unauthorized
**Solution**: Token expired or invalid. Login again to get new token.

### Issue: 403 Forbidden
**Solution**: User doesn't have permission. Check if using correct role.

### Issue: Connection refused
**Solution**: Backend not running. Start with `mvnw spring-boot:run`

### Issue: 404 Not Found
**Solution**: Check URL and endpoint path. Verify backend is on port 8080.

## Success Indicators

You'll know APIs are working when:
- ✅ Login returns a JWT token
- ✅ Authenticated endpoints return data
- ✅ POST requests create records
- ✅ Data persists in MySQL database
- ✅ Frontend can fetch and display data

## Next Steps

Once APIs are working:
1. Integrate with frontend (see `FRONTEND-BACKEND-INTEGRATION.md`)
2. Replace mock data in dashboards with real API calls
3. Test all user workflows (Student, Faculty, Admin)
4. Deploy to production

---

**Happy Testing!** 🚀
