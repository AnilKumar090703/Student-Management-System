-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS studentdb;
USE studentdb;

-- Create students table with roll number
CREATE TABLE IF NOT EXISTS students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    roll_number VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    course VARCHAR(100) NOT NULL,
    enrollment_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Add indexes
CREATE INDEX idx_roll_number ON students(roll_number);
CREATE INDEX idx_email ON students(email);

-- Create a function to generate roll numbers (YYMMNNxx format)
-- YY = year, MM = month, NN = sequence, xx = checksum
DELIMITER //
CREATE FUNCTION IF NOT EXISTS GenerateRollNumber() 
RETURNS VARCHAR(10)
BEGIN
    DECLARE yearPart CHAR(2);
    DECLARE monthPart CHAR(2);
    DECLARE seqPart CHAR(2);
    DECLARE checkPart CHAR(2);
    DECLARE newRollNumber VARCHAR(10);
    
    -- Get year and month
    SET yearPart = RIGHT(YEAR(CURRENT_DATE), 2);
    SET monthPart = LPAD(MONTH(CURRENT_DATE), 2, '0');
    
    -- Get sequence number (01-99)
    SET seqPart = LPAD(
        COALESCE(
            (SELECT RIGHT(roll_number, 4) + 1 
             FROM students 
             WHERE LEFT(roll_number, 4) = CONCAT(yearPart, monthPart)
             ORDER BY roll_number DESC 
             LIMIT 1
            ),
            1
        ),
        2, '0'
    );
    
    -- Simple checksum (sum of all digits modulo 99)
    SET checkPart = LPAD(
        (
            CAST(yearPart AS UNSIGNED) + 
            CAST(monthPart AS UNSIGNED) + 
            CAST(seqPart AS UNSIGNED)
        ) % 99,
        2, '0'
    );
    
    SET newRollNumber = CONCAT(yearPart, monthPart, seqPart, checkPart);
    
    RETURN newRollNumber;
END //
DELIMITER ;

-- Sample trigger to auto-generate roll number
DELIMITER //
CREATE TRIGGER IF NOT EXISTS before_student_insert 
BEFORE INSERT ON students
FOR EACH ROW 
BEGIN
    IF NEW.roll_number IS NULL OR NEW.roll_number = '' THEN
        SET NEW.roll_number = GenerateRollNumber();
    END IF;
END //
DELIMITER ;