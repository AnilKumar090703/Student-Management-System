package com.studentmgmt.backend.repository;

import com.studentmgmt.backend.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Student findByRollNumber(String rollNumber);

    Student findByEmail(String email);
}
