# Campus360 – Frontend ↔ Backend Integration Guide

## Quick Start

### 1. Start Backend (Spring Boot REST API)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
Backend will run on: **http://localhost:8080**

### 2. Start Frontend (React/Next.js Dashboard)
```powershell
cd "Student Management System"  # or your Next.js root
npm install  # or pnpm install
npm run dev  # or pnpm dev
```
Frontend will run on: **http://localhost:3000**

## API Integration (RESTful)

### Create API Service File (`lib/api.ts`)

Create `lib/api.ts`:

```typescript
const API_BASE_URL = 'http://localhost:8080/api';

// Get token from localStorage
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

export const api = {
  // Auth
  login: async (username: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return response.json();
  },

  register: async (data: any) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  getCurrentUser: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { ...getAuthHeader() },
    });
    return response.json();
  },

  // Students
  getStudents: async () => {
    const response = await fetch(`${API_BASE_URL}/students`, {
      headers: { ...getAuthHeader() },
    });
    return response.json();
  },

  getStudentById: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/students/${id}`, {
      headers: { ...getAuthHeader() },
    });
    return response.json();
  },

  // Attendance
  getStudentAttendance: async (studentId: number) => {
    const response = await fetch(`${API_BASE_URL}/attendance/student/${studentId}`, {
      headers: { ...getAuthHeader() },
    });
    return response.json();
  },

  getAttendancePercentage: async (studentId: number, courseId: number) => {
    const response = await fetch(
      `${API_BASE_URL}/attendance/student/${studentId}/course/${courseId}/percentage`,
      { headers: { ...getAuthHeader() } }
    );
    return response.json();
  },

  markAttendance: async (data: any) => {
    const response = await fetch(`${API_BASE_URL}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // Grades (optional marks module)
  getStudentGrades: async (studentId: number) => {
    const response = await fetch(`${API_BASE_URL}/grades/student/${studentId}`, {
      headers: { ...getAuthHeader() },
    });
    return response.json();
  },

  addGrade: async (data: any) => {
    const response = await fetch(`${API_BASE_URL}/grades`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // Courses
  getCourses: async () => {
    const response = await fetch(`${API_BASE_URL}/courses`, {
      headers: { ...getAuthHeader() },
    });
    return response.json();
  },

  getCoursesByFaculty: async (facultyId: number) => {
    const response = await fetch(`${API_BASE_URL}/courses/faculty/${facultyId}`, {
      headers: { ...getAuthHeader() },
    });
    return response.json();
  },

  // Feedback
  submitFeedback: async (data: any) => {
    const response = await fetch(`${API_BASE_URL}/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // Announcements
  getAnnouncements: async () => {
    const response = await fetch(`${API_BASE_URL}/announcements`, {
      headers: { ...getAuthHeader() },
    });
    return response.json();
  },

  createAnnouncement: async (data: any) => {
    const response = await fetch(`${API_BASE_URL}/announcements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },
};
```

## Update Login Component

Update `components/auth/login-page.tsx`:

```typescript
import { api } from '@/lib/api';

// In your login handler:
const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  
  try {
    const response = await api.login(username, password);
    
    if (response.token) {
      // Store auth data
      localStorage.setItem('token', response.token);
      localStorage.setItem('role', response.role);
      localStorage.setItem('username', response.username);
      localStorage.setItem('userId', response.id);
      
      // Redirect based on role
      if (response.role === 'STUDENT') {
        router.push('/student');
      } else if (response.role === 'FACULTY') {
        router.push('/faculty');
      } else if (response.role === 'ADMIN') {
        router.push('/admin');
      }
    } else {
      alert('Login failed');
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('Login failed. Please check your credentials.');
  }
};
```

## Update Dashboard Components

### Student Dashboard (fetch attendance & optional marks)
Update `components/dashboards/student-dashboard.tsx`:

```typescript
import { api } from '@/lib/api';
import { useEffect, useState } from 'react';

export default function StudentDashboard() {
  const [studentData, setStudentData] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get current user
        const user = await api.getCurrentUser();
        setStudentData(user);

        // Get attendance
        const attendanceData = await api.getStudentAttendance(user.id);
        setAttendance(attendanceData);

        // Get grades
        const gradesData = await api.getStudentGrades(user.id);
        setGrades(gradesData);

        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;

  // Rest of your component...
}
```

### Faculty Dashboard (courses + attendance marking)
Update `components/dashboards/faculty-dashboard.tsx`:

```typescript
import { api } from '@/lib/api';

// Fetch courses taught by faculty
useEffect(() => {
  const fetchCourses = async () => {
    const facultyId = localStorage.getItem('userId');
    const courses = await api.getCoursesByFaculty(facultyId);
    setCourses(courses);
  };
  fetchCourses();
}, []);

// Mark attendance
const handleMarkAttendance = async (data) => {
  try {
    await api.markAttendance({
      studentId: data.studentId,
      courseId: data.courseId,
      attendanceDate: new Date().toISOString().split('T')[0],
      status: data.status,
    });
    alert('Attendance marked successfully');
  } catch (error) {
    alert('Failed to mark attendance');
  }
};
```

### Admin Dashboard (user & announcement management)
Update `components/dashboards/admin-dashboard.tsx`:

```typescript
import { api } from '@/lib/api';

// Fetch all students
useEffect(() => {
  const fetchStudents = async () => {
    const students = await api.getStudents();
    setStudents(students);
  };
  fetchStudents();
}, []);

// Create announcement
const handleCreateAnnouncement = async (data) => {
  try {
    await api.createAnnouncement({
      title: data.title,
      content: data.content,
      type: data.type,
      targetAudience: data.targetAudience,
      department: data.department,
    });
    alert('Announcement created successfully');
  } catch (error) {
    alert('Failed to create announcement');
  }
};
```

## Environment Variables

Create `.env.local` in your Next.js root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

Update API service:
```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
```

## Testing the Integration

### Test Login Credentials
```
Admin:
- Username: admin
- Password: password123

Faculty:
- Username: dr.kumar
- Password: password123

Student:
- Username: john.doe
- Password: password123
```

### Test Workflow

1. **Login**: Use the credentials above
2. **View Dashboard**: Data should load from backend
3. **Student Actions**:
   - View attendance
   - View grades
   - Submit feedback
4. **Faculty Actions**:
   - View courses
   - Mark attendance
   - Add grades
5. **Admin Actions**:
   - View all users
   - Create announcements
   - Manage courses

## Error Handling

Add error handling to API calls:

```typescript
export const handleApiError = (error: any) => {
  if (error.response?.status === 401) {
    // Unauthorized - redirect to login
    localStorage.clear();
    window.location.href = '/';
  } else if (error.response?.status === 403) {
    alert('You do not have permission to perform this action');
  } else {
    alert('An error occurred. Please try again.');
  }
};

// Use in API calls:
try {
  const data = await api.getStudents();
} catch (error) {
  handleApiError(error);
}
```

## CORS Configuration

If you face CORS issues, update backend `application.properties`:

```properties
app.cors.allowed-origins=http://localhost:3000,http://localhost:3001
```

Or add CORS configuration in Spring:

```java
@Configuration
public class CorsConfig {
    @Bean
    public CorsFilter corsFilter() {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.addAllowedOrigin("http://localhost:3000");
        config.addAllowedHeader("*");
        config.addAllowedMethod("*");
        source.registerCorsConfiguration("/**", config);
        return new CorsFilter(source);
    }
}
```

## Next Steps

1. ✅ Backend is running
2. ✅ API service created
3. 🔄 Update all dashboard components to fetch real data
4. 🔄 Test all CRUD operations
5. 🔄 Add loading states and error handling
6. 🔄 Deploy to production

## Tips

- Always check browser console for errors
- Use browser DevTools Network tab to debug API calls
- Test with different user roles
- Handle token expiration gracefully
- Add loading spinners for better UX
