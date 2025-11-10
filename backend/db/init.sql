-- Active: 1758467965636@@127.0.0.1@3307
-- init.sql
-- Creates the database and a helper user for local development
-- Adjust the username/password as appropriate for your environment

CREATE DATABASE IF NOT EXISTS `studentdb` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create an application user (change password when used in production)
CREATE USER IF NOT EXISTS 'student_app'@'localhost' IDENTIFIED BY 'student_pass';
GRANT ALL PRIVILEGES ON `studentdb`.* TO 'student_app'@'localhost';
FLUSH PRIVILEGES;

-- Optional: create a default schema or seed data here
-- Example: create a sample student table row would be created by Hibernate automatically
