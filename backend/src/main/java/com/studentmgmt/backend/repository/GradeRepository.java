package com.studentmgmt.backend.repository;

import com.studentmgmt.backend.model.Grade;
import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GradeRepository extends JpaRepository<Grade, Long> {
    List<Grade> findByStudent(Student student);

    List<Grade> findByStudentId(Long studentId);

    List<Grade> findByCourse(Course course);

    List<Grade> findByCourseId(Long courseId);

    List<Grade> findByStudentAndCourse(Student student, Course course);

    Optional<Grade> findByStudentAndCourseAndExamType(Student student, Course course, String examType);

    @Query("SELECT AVG(g.gradePoint) FROM Grade g WHERE g.student = :student")
    Double calculateCGPAByStudent(@Param("student") Student student);
}
