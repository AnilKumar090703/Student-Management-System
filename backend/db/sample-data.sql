-- Sample Data for Student Management System
-- Run this after the application has created all tables

USE studentdb;

-- Insert sample users (passwords are 'password123' - bcrypt hashed)
INSERT INTO users (username, password, email, role, first_name, last_name, phone_number, active, created_at, updated_at) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8mYrFOT8RVqD4YPi/a', 'admin@school.com', 'ADMIN', 'System', 'Administrator', '1234567890', 1, NOW(), NOW()),
('dr.kumar', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8mYrFOT8RVqD4YPi/a', 'kumar@school.com', 'FACULTY', 'Rajesh', 'Kumar', '9876543210', 1, NOW(), NOW()),
('john.doe', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8mYrFOT8RVqD4YPi/a', 'john@school.com', 'STUDENT', 'John', 'Doe', '9876543211', 1, NOW(), NOW()),
('jane.smith', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8mYrFOT8RVqD4YPi/a', 'jane@school.com', 'STUDENT', 'Jane', 'Smith', '9876543212', 1, NOW(), NOW());

-- Insert sample faculty
INSERT INTO faculty (user_id, employee_id, department, designation, specialization, qualification, experience, active, created_at, updated_at)
SELECT id, 'FAC001', 'Computer Science', 'Professor', 'Machine Learning', 'PhD in Computer Science', 15, 1, NOW(), NOW()
FROM users WHERE username = 'dr.kumar';

-- Insert sample students
INSERT INTO students (user_id, roll_number, department, course, year, semester, cgpa, active, created_at, updated_at)
SELECT id, '23915A6606', 'Computer Science', 'CSE (AI & ML)', 3, 'VI', 6.9, 1, NOW(), NOW()
FROM users WHERE username = 'Anil kumar';

INSERT INTO students (user_id, roll_number, department, course, year, semester, cgpa, active, created_at, updated_at)
SELECT id, '23915A6607', 'Computer Science', 'CSE (AI & ML)', 3, 'VI', 8.7, 1, NOW(), NOW()
FROM users WHERE username = 'jane.smith';

-- Insert sample courses
INSERT INTO courses (course_code, course_name, department, credits, semester, year, description, faculty_id, active, created_at, updated_at)
SELECT 'CS601', 'Machine Learning', 'Computer Science', 4, 'VI', 3, 
'Introduction to Machine Learning algorithms and applications',
f.id, 1, NOW(), NOW()
FROM faculty f WHERE f.employee_id = 'FAC001';

INSERT INTO courses (course_code, course_name, department, credits, semester, year, description, faculty_id, active, created_at, updated_at)
SELECT 'CS602', 'Web Development', 'Computer Science', 3, 'VI', 3, 
'Full stack web development with modern frameworks',
f.id, 1, NOW(), NOW()
FROM faculty f WHERE f.employee_id = 'FAC001';

INSERT INTO courses (course_code, course_name, department, credits, semester, year, description, faculty_id, active, created_at, updated_at)
SELECT 'CS603', 'Data Science', 'Computer Science', 4, 'VI', 3, 
'Data analysis, visualization and statistical methods',
f.id, 1, NOW(), NOW()
FROM faculty f WHERE f.employee_id = 'FAC001';

-- Insert sample enrollments
INSERT INTO enrollments (student_id, course_id, status, semester, year, enrolled_at)
SELECT s.id, c.id, 'ACTIVE', 'VI', 3, NOW()
FROM students s, courses c
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS601';

INSERT INTO enrollments (student_id, course_id, status, semester, year, enrolled_at)
SELECT s.id, c.id, 'ACTIVE', 'VI', 3, NOW()
FROM students s, courses c
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS602';

INSERT INTO enrollments (student_id, course_id, status, semester, year, enrolled_at)
SELECT s.id, c.id, 'ACTIVE', 'VI', 3, NOW()
FROM students s, courses c
WHERE s.roll_number = '23915A6607' AND c.course_code = 'CS601';

-- Insert sample attendance (last 5 days)
INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by, created_at)
SELECT s.id, c.id, CURDATE() - INTERVAL 4 DAY, 'PRESENT', f.id, NOW()
FROM students s, courses c, faculty f
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS601' AND f.employee_id = 'FAC001';

INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by, created_at)
SELECT s.id, c.id, CURDATE() - INTERVAL 3 DAY, 'PRESENT', f.id, NOW()
FROM students s, courses c, faculty f
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS601' AND f.employee_id = 'FAC001';

INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by, created_at)
SELECT s.id, c.id, CURDATE() - INTERVAL 2 DAY, 'ABSENT', f.id, NOW()
FROM students s, courses c, faculty f
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS601' AND f.employee_id = 'FAC001';

INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by, created_at)
SELECT s.id, c.id, CURDATE() - INTERVAL 1 DAY, 'PRESENT', f.id, NOW()
FROM students s, courses c, faculty f
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS601' AND f.employee_id = 'FAC001';

INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by, created_at)
SELECT s.id, c.id, CURDATE(), 'PRESENT', f.id, NOW()
FROM students s, courses c, faculty f
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS601' AND f.employee_id = 'FAC001';

-- Insert sample grades
INSERT INTO grades (student_id, course_id, exam_type, marks_obtained, total_marks, letter_grade, grade_point, graded_by, created_at, updated_at)
SELECT s.id, c.id, 'MID1', 85, 100, 'A', 9.0, f.id, NOW(), NOW()
FROM students s, courses c, faculty f
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS601' AND f.employee_id = 'FAC001';

INSERT INTO grades (student_id, course_id, exam_type, marks_obtained, total_marks, letter_grade, grade_point, graded_by, created_at, updated_at)
SELECT s.id, c.id, 'MID2', 90, 100, 'A+', 10.0, f.id, NOW(), NOW()
FROM students s, courses c, faculty f
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS601' AND f.employee_id = 'FAC001';

INSERT INTO grades (student_id, course_id, exam_type, marks_obtained, total_marks, letter_grade, grade_point, graded_by, created_at, updated_at)
SELECT s.id, c.id, 'ASSIGNMENT', 95, 100, 'A+', 10.0, f.id, NOW(), NOW()
FROM students s, courses c, faculty f
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS602' AND f.employee_id = 'FAC001';

-- Insert sample announcements
INSERT INTO announcements (title, content, type, target_audience, department, created_by, active, created_at, updated_at)
SELECT 'Mid-Term Examinations', 
'Mid-term examinations will be conducted from next week. Please check the schedule.', 
'EXAM', 'ALL', NULL,
u.id, 1, NOW(), NOW()
FROM users u WHERE u.username = 'admin';

INSERT INTO announcements (title, content, type, target_audience, department, created_by, active, created_at, updated_at)
SELECT 'Holiday Notice', 
'College will remain closed on Monday for public holiday.', 
'HOLIDAY', 'ALL', NULL,
u.id, 1, NOW(), NOW()
FROM users u WHERE u.username = 'admin';

-- Insert sample feedback
INSERT INTO feedback (student_id, course_id, faculty_id, feedback_type, comments, rating, anonymous, created_at)
SELECT s.id, c.id, f.id, 'COURSE', 
'The course is very well structured and the teaching methodology is excellent.', 
5, 0, NOW()
FROM students s, courses c, faculty f
WHERE s.roll_number = '23915A6606' AND c.course_code = 'CS601' AND f.employee_id = 'FAC001';

-- Verify data
SELECT 'Users Created:' as Info, COUNT(*) as Count FROM users;
SELECT 'Students Created:' as Info, COUNT(*) as Count FROM students;
SELECT 'Faculty Created:' as Info, COUNT(*) as Count FROM faculty;
SELECT 'Courses Created:' as Info, COUNT(*) as Count FROM courses;
SELECT 'Enrollments Created:' as Info, COUNT(*) as Count FROM enrollments;
SELECT 'Attendance Records:' as Info, COUNT(*) as Count FROM attendance;
SELECT 'Grade Records:' as Info, COUNT(*) as Count FROM grades;
SELECT 'Feedback Records:' as Info, COUNT(*) as Count FROM feedback;
SELECT 'Announcements:' as Info, COUNT(*) as Count FROM announcements;

-- Display sample login credentials
SELECT '====== SAMPLE LOGIN CREDENTIALS ======' as '';
SELECT 'Admin Login' as Role, 'admin' as Username, 'password123' as Password;
SELECT 'Faculty Login' as Role, 'dr.kumar' as Username, 'password123' as Password;
SELECT 'Student Login' as Role, 'john.doe' as Username, 'password123' as Password;
SELECT 'Student Login' as Role, 'jane.smith' as Username, 'password123' as Password;
