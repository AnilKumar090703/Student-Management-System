# Grades Table Database Setup

## Overview
The `grades` table stores all student marks/grades for different courses and exam types in the Student Management System.

## Table Structure

### Columns
- **id**: Primary key (auto-increment)
- **student_id**: Foreign key to students table
- **course_id**: Foreign key to courses table
- **exam_type**: Type of exam (MID1, MID2, SEMESTER, LAB, etc.)
- **marks_obtained**: Marks scored by student
- **total_marks**: Maximum marks for the exam
- **letter_grade**: Grade (A+, A, B+, B, C, D, F)
- **grade_point**: Grade point (0-10 scale)
- **remarks**: Optional comments from faculty
- **graded_by**: Foreign key to faculty table (who graded)
- **created_at**: Timestamp when grade was created
- **updated_at**: Timestamp when grade was last updated

### Constraints
1. **Unique Constraint**: One grade per student per course per exam type
2. **Foreign Keys**: 
   - Links to students (CASCADE delete)
   - Links to courses (CASCADE delete)
   - Links to faculty (SET NULL on delete)
3. **Check Constraints**:
   - marks_obtained must be between 0 and total_marks
   - grade_point must be between 0 and 10

### Indexes
- Student ID index for fast student queries
- Course ID index for fast course queries
- Exam type index for filtering by exam
- Created date index for chronological queries

## How to Run the Setup

### Option 1: Using MySQL Command Line
```bash
# Navigate to the backend/db directory
cd "C:\Users\anilk\Downloads\Student Management System\backend\db"

# Run the SQL script
mysql -u root -p student_management < grades-table-setup.sql
```

### Option 2: Using MySQL Workbench
1. Open MySQL Workbench
2. Connect to your database
3. Go to File → Open SQL Script
4. Select `grades-table-setup.sql`
5. Click Execute (⚡ icon)

### Option 3: Using Spring Boot (Automatic)
The table will be created automatically by Hibernate/JPA when the application starts if it doesn't exist.

## Sample Data Included

The script includes sample grades for 5 students:
- **Student 1**: Excellent performer (A+ grades)
- **Student 2**: Good performer (B+/A grades)
- **Student 3**: Consistent performer (A/B+ grades)
- **Student 4**: Average performer (C grades)
- **Student 5**: Outstanding performer (all A+ grades)

Sample data covers:
- Deep Learning (DL)
- Nature Inspired Computing (NIC)
- Full Stack Development (FSD)

Exam types covered:
- MID1 (30 marks)
- MID2 (30 marks)
- SEMESTER (60 marks)
- LAB (20 marks)

## Verification Queries

After running the script, verify the setup:

```sql
-- Check if table exists
SHOW TABLES LIKE 'grades';

-- View table structure
DESCRIBE grades;

-- Count total records
SELECT COUNT(*) FROM grades;

-- View sample data
SELECT * FROM grades LIMIT 10;

-- View grades with student and course details
SELECT 
    g.id,
    s.roll_number,
    CONCAT(s.first_name, ' ', s.last_name) as student_name,
    c.course_code,
    c.course_name,
    g.exam_type,
    g.marks_obtained,
    g.total_marks,
    g.letter_grade,
    g.grade_point
FROM grades g
JOIN students s ON g.student_id = s.id
JOIN courses c ON g.course_id = c.id
ORDER BY s.roll_number, c.course_code, g.exam_type;
```

## API Endpoints

The grades table is accessed through these REST API endpoints:

- `GET /api/grades` - Get all grades (Admin/Faculty only)
- `GET /api/grades/student/{studentId}` - Get grades for a student
- `GET /api/grades/course/{courseId}` - Get grades for a course (Faculty only)
- `POST /api/grades` - Create new grade (Faculty only)
- `PUT /api/grades/{id}` - Update existing grade (Faculty only)
- `DELETE /api/grades/{id}` - Delete grade (Admin only)

## Grade Calculation Rules

### Letter Grades
- **A+**: 90% and above (Grade Point: 10)
- **A**: 80-89% (Grade Point: 9)
- **B+**: 70-79% (Grade Point: 8)
- **B**: 60-69% (Grade Point: 7)
- **C**: 50-59% (Grade Point: 6)
- **D**: 40-49% (Grade Point: 5)
- **F**: Below 40% (Grade Point: 0)

### Exam Weightages (Default)
- Mid-1: 15%
- Mid-2: 15%
- Semester: 60%
- Lab: 10%
- **Total**: 100%

## Usage Examples

### Insert a new grade
```sql
INSERT INTO grades (student_id, course_id, exam_type, marks_obtained, total_marks, letter_grade, grade_point, remarks, graded_by)
VALUES (1, 1, 'MID1', 27, 30, 'A+', 10, 'Excellent work', 1);
```

### Update a grade
```sql
UPDATE grades 
SET marks_obtained = 28, letter_grade = 'A+', grade_point = 10, remarks = 'Outstanding performance'
WHERE id = 1;
```

### Calculate student's CGPA
```sql
SELECT 
    s.roll_number,
    CONCAT(s.first_name, ' ', s.last_name) as name,
    AVG(g.grade_point) as cgpa,
    COUNT(DISTINCT g.course_id) as courses_completed
FROM grades g
JOIN students s ON g.student_id = s.id
WHERE s.id = 1
GROUP BY s.id, s.roll_number, s.first_name, s.last_name;
```

### Get course-wise performance
```sql
SELECT 
    c.course_code,
    c.course_name,
    g.exam_type,
    COUNT(*) as students_evaluated,
    AVG(g.marks_obtained) as avg_marks,
    AVG(g.grade_point) as avg_grade_point
FROM grades g
JOIN courses c ON g.course_id = c.id
GROUP BY c.id, c.course_code, c.course_name, g.exam_type
ORDER BY c.course_code, g.exam_type;
```

## Troubleshooting

### Issue: Foreign key constraint fails
**Solution**: Make sure students, courses, and faculty tables exist and have data before inserting grades.

### Issue: Duplicate entry error
**Solution**: The unique constraint prevents duplicate grades. Use UPDATE instead of INSERT for existing records.

### Issue: Table already exists
**Solution**: The script uses `CREATE TABLE IF NOT EXISTS`, so it won't fail if the table exists. To recreate, drop the table first:
```sql
DROP TABLE IF EXISTS grades;
```

## Maintenance

### Backup grades data
```sql
-- Export to CSV
SELECT * FROM grades 
INTO OUTFILE '/tmp/grades_backup.csv'
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\n';
```

### Clear all grades (use with caution)
```sql
TRUNCATE TABLE grades;
```

### Remove sample data only
```sql
DELETE FROM grades WHERE remarks LIKE '%Sample data%';
```

## Integration with Frontend

The faculty marks management component automatically:
1. Loads existing grades from the database
2. Allows editing marks inline
3. Saves all changes with one "Save All Changes" button
4. Creates missing student records automatically
5. Shows success/failure for each save operation

Students can view their grades in the Student Dashboard → Marks tab.
