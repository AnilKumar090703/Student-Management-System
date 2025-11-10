-- =====================================================
-- Grades Table Setup and Sample Data
-- =====================================================
-- This script creates the grades table if it doesn't exist
-- and populates it with sample marks data for students
-- =====================================================

-- Create grades table (if not exists)
CREATE TABLE IF NOT EXISTS grades (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    exam_type ENUM('MID1', 'MID2', 'SEMESTER', 'LAB') NOT NULL,
    marks_obtained DOUBLE,
    total_marks DOUBLE,
    letter_grade ENUM('A+', 'A', 'B+', 'B', 'C', 'D', 'F'),
    grade_point DOUBLE,
    remarks VARCHAR(255),
    graded_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_grades_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_grades_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT fk_grades_faculty FOREIGN KEY (graded_by) REFERENCES faculty(id) ON DELETE SET NULL,
    
    -- Unique constraint: one grade per student per course per exam type
    CONSTRAINT unique_student_course_exam UNIQUE (student_id, course_id, exam_type),
    
    -- Check constraints
    CONSTRAINT chk_marks_valid CHECK (marks_obtained >= 0 AND marks_obtained <= total_marks),
    CONSTRAINT chk_grade_point_valid CHECK (grade_point >= 0 AND grade_point <= 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create indexes for better query performance
-- Note: Ignoring errors if indexes already exist
CREATE INDEX idx_grades_student ON grades(student_id);
CREATE INDEX idx_grades_course ON grades(course_id);
CREATE INDEX idx_grades_exam_type ON grades(exam_type);
CREATE INDEX idx_grades_created_at ON grades(created_at);

-- =====================================================
-- Sample Data for Testing
-- =====================================================
-- Note: This assumes you have students, courses, and faculty in the database
-- Adjust the IDs according to your actual data

-- Clear existing sample data (optional - comment out if you want to keep existing data)
-- DELETE FROM grades WHERE remarks LIKE '%Sample data%';

-- Insert sample grades for students
-- Assuming:
-- - Student IDs 1-10 exist
-- - Course IDs 1-7 exist (DL, NIC, FSD, WT, DL-Lab, FSD-Lab, OE)
-- - Faculty ID 1 exists

-- Sample grades for Student ID 1 across different courses and exam types
INSERT IGNORE INTO grades (student_id, course_id, exam_type, marks_obtained, total_marks, letter_grade, grade_point, remarks, graded_by)
VALUES
    -- Deep Learning (Course 1)
    (1, 1, 'MID1', 27, 30, 'A+', 10, 'Excellent performance', 1),
    (1, 1, 'MID2', 25, 30, 'A', 9, 'Good work', 1),
    (1, 1, 'SEMESTER', 54, 60, 'A+', 10, 'Outstanding', 1),
    (1, 1, 'LAB', 18, 20, 'A+', 10, 'Perfect lab work', 1),
    
    -- NIC (Course 2)
    (1, 2, 'MID1', 24, 30, 'A', 9, 'Well done', 1),
    (1, 2, 'MID2', 26, 30, 'A', 9, 'Good understanding', 1),
    (1, 2, 'SEMESTER', 51, 60, 'A', 9, 'Strong performance', 1),
    
    -- FSD (Course 3)
    (1, 3, 'MID1', 28, 30, 'A+', 10, 'Excellent', 1),
    (1, 3, 'MID2', 27, 30, 'A+', 10, 'Great work', 1),
    (1, 3, 'SEMESTER', 55, 60, 'A+', 10, 'Outstanding', 1),
    (1, 3, 'LAB', 19, 20, 'A+', 10, 'Perfect', 1);

-- Sample grades for Student ID 2
INSERT IGNORE INTO grades (student_id, course_id, exam_type, marks_obtained, total_marks, letter_grade, grade_point, remarks, graded_by)
VALUES
    (2, 1, 'MID1', 22, 30, 'B+', 8, 'Good effort', 1),
    (2, 1, 'MID2', 23, 30, 'B+', 8, 'Improving', 1),
    (2, 1, 'SEMESTER', 48, 60, 'A', 9, 'Good work', 1),
    (2, 2, 'MID1', 20, 30, 'B', 7, 'Needs more focus', 1),
    (2, 2, 'MID2', 21, 30, 'B', 7, 'Steady progress', 1);

-- Sample grades for Student ID 3
INSERT IGNORE INTO grades (student_id, course_id, exam_type, marks_obtained, total_marks, letter_grade, grade_point, remarks, graded_by)
VALUES
    (3, 1, 'MID1', 25, 30, 'A', 9, 'Very good', 1),
    (3, 1, 'MID2', 24, 30, 'A', 9, 'Consistent', 1),
    (3, 2, 'MID1', 26, 30, 'A', 9, 'Excellent', 1),
    (3, 3, 'MID1', 23, 30, 'B+', 8, 'Good performance', 1);

-- Add more sample data for testing different scenarios
INSERT IGNORE INTO grades (student_id, course_id, exam_type, marks_obtained, total_marks, letter_grade, grade_point, remarks, graded_by)
VALUES
    -- Student 4: Average performer
    (4, 1, 'MID1', 18, 30, 'C', 6, 'Need improvement', 1),
    (4, 1, 'MID2', 19, 30, 'C', 6, 'Improving slowly', 1),
    (4, 2, 'MID1', 17, 30, 'C', 6, 'More effort needed', 1),
    
    -- Student 5: Excellent student
    (5, 1, 'MID1', 29, 30, 'A+', 10, 'Brilliant', 1),
    (5, 1, 'MID2', 28, 30, 'A+', 10, 'Outstanding', 1),
    (5, 1, 'SEMESTER', 58, 60, 'A+', 10, 'Perfect understanding', 1),
    (5, 1, 'LAB', 20, 20, 'A+', 10, 'Flawless', 1);

-- =====================================================
-- Utility Queries for Testing
-- =====================================================

-- View all grades for a specific student (Student ID 1)
-- SELECT g.*, s.roll_number, s.first_name, s.last_name, c.course_name, c.course_code
-- FROM grades g
-- JOIN students s ON g.student_id = s.id
-- JOIN courses c ON g.course_id = c.id
-- WHERE g.student_id = 1
-- ORDER BY c.course_code, g.exam_type;

-- View all grades for a specific course (Course ID 1)
-- SELECT g.*, s.roll_number, s.first_name, s.last_name
-- FROM grades g
-- JOIN students s ON g.student_id = s.id
-- WHERE g.course_id = 1
-- ORDER BY s.roll_number, g.exam_type;

-- Calculate average marks by exam type
-- SELECT 
--     exam_type,
--     COUNT(*) as total_students,
--     AVG(marks_obtained) as avg_marks,
--     AVG(grade_point) as avg_grade_point
-- FROM grades
-- GROUP BY exam_type;

-- Find students with low performance (Grade D or F)
-- SELECT DISTINCT s.roll_number, s.first_name, s.last_name, g.letter_grade, g.exam_type, c.course_name
-- FROM grades g
-- JOIN students s ON g.student_id = s.id
-- JOIN courses c ON g.course_id = c.id
-- WHERE g.letter_grade IN ('D', 'F')
-- ORDER BY s.roll_number;

-- Calculate overall GPA for a student (Student ID 1)
-- SELECT 
--     s.roll_number,
--     s.first_name,
--     s.last_name,
--     AVG(g.grade_point) as cgpa,
--     COUNT(DISTINCT g.course_id) as courses_taken
-- FROM grades g
-- JOIN students s ON g.student_id = s.id
-- WHERE g.student_id = 1
-- GROUP BY s.id, s.roll_number, s.first_name, s.last_name;

-- =====================================================
-- Data Verification
-- =====================================================

-- Check total records
-- SELECT COUNT(*) as total_grades FROM grades;

-- Check unique students with grades
-- SELECT COUNT(DISTINCT student_id) as students_with_grades FROM grades;

-- Check unique courses with grades
-- SELECT COUNT(DISTINCT course_id) as courses_with_grades FROM grades;

-- View grade distribution
-- SELECT 
--     letter_grade,
--     COUNT(*) as count,
--     ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM grades), 2) as percentage
-- FROM grades
-- GROUP BY letter_grade
-- ORDER BY grade_point DESC;

-- In MySQL:
USE studentdb;

-- Count total grades
SELECT COUNT(*) FROM grades;

-- View sample grades
SELECT 
    s.roll_number,
    CONCAT(s.first_name, ' ', s.last_name) as name,
    c.course_code,
    g.exam_type,
    g.marks_obtained,
    g.letter_grade
FROM grades g
JOIN students s ON g.student_id = s.id  
JOIN courses c ON g.course_id = c.id
LIMIT 10;
