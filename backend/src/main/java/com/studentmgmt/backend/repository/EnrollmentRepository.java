package com.studentmgmt.backend.repository;

import com.studentmgmt.backend.model.Enrollment;
import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByStudent(Student student);

    List<Enrollment> findByStudentId(Long studentId);

    List<Enrollment> findByCourse(Course course);

    List<Enrollment> findByCourseId(Long courseId);

    Optional<Enrollment> findByStudentAndCourse(Student student, Course course);

    List<Enrollment> findByStatus(Enrollment.EnrollmentStatus status);

    List<Enrollment> findByStudentIdAndStatus(Long studentId, Enrollment.EnrollmentStatus status);

    boolean existsByStudentAndCourse(Student student, Course course);
}
