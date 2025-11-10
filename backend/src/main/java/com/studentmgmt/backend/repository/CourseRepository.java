package com.studentmgmt.backend.repository;

import com.studentmgmt.backend.model.Course;
import com.studentmgmt.backend.model.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    Optional<Course> findByCourseCode(String courseCode);

    List<Course> findByDepartment(String department);

    List<Course> findByFaculty(Faculty faculty);

    List<Course> findByFacultyId(Long facultyId);

    List<Course> findBySemester(String semester);

    List<Course> findByYear(Integer year);

    List<Course> findByActiveTrue();

    boolean existsByCourseCode(String courseCode);
}
