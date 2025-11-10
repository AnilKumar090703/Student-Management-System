package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.dto.ApiResponse;
import com.studentmgmt.backend.model.Course;
import com.studentmgmt.backend.model.Faculty;
import com.studentmgmt.backend.repository.CourseRepository;
import com.studentmgmt.backend.repository.FacultyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    @GetMapping
    public ResponseEntity<List<Course>> getAllCourses() {
        return ResponseEntity.ok(courseRepository.findByActiveTrue());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCourseById(@PathVariable Long id) {
        return courseRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/code/{courseCode}")
    public ResponseEntity<?> getCourseByCode(@PathVariable String courseCode) {
        return courseRepository.findByCourseCode(courseCode)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/department/{department}")
    public ResponseEntity<List<Course>> getCoursesByDepartment(@PathVariable String department) {
        return ResponseEntity.ok(courseRepository.findByDepartment(department));
    }

    @GetMapping("/faculty/{facultyId}")
    public ResponseEntity<List<Course>> getCoursesByFaculty(@PathVariable Long facultyId) {
        return ResponseEntity.ok(courseRepository.findByFacultyId(facultyId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCourse(@RequestBody Course course) {
        try {
            if (courseRepository.existsByCourseCode(course.getCourseCode())) {
                return ResponseEntity.badRequest()
                        .body(new ApiResponse(false, "Course code already exists"));
            }

            if (course.getFaculty() != null && course.getFaculty().getId() != null) {
                Faculty faculty = facultyRepository.findById(course.getFaculty().getId())
                        .orElseThrow(() -> new RuntimeException("Faculty not found"));
                course.setFaculty(faculty);
            }

            course.setActive(true);
            Course savedCourse = courseRepository.save(course);
            return ResponseEntity.ok(savedCourse);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error creating course: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateCourse(@PathVariable Long id, @RequestBody Course courseDetails) {
        try {
            Course course = courseRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Course not found"));

            if (courseDetails.getCourseName() != null) {
                course.setCourseName(courseDetails.getCourseName());
            }
            if (courseDetails.getDepartment() != null) {
                course.setDepartment(courseDetails.getDepartment());
            }
            if (courseDetails.getCredits() != null) {
                course.setCredits(courseDetails.getCredits());
            }
            if (courseDetails.getSemester() != null) {
                course.setSemester(courseDetails.getSemester());
            }
            if (courseDetails.getYear() != null) {
                course.setYear(courseDetails.getYear());
            }
            if (courseDetails.getDescription() != null) {
                course.setDescription(courseDetails.getDescription());
            }
            if (courseDetails.getFaculty() != null && courseDetails.getFaculty().getId() != null) {
                Faculty faculty = facultyRepository.findById(courseDetails.getFaculty().getId())
                        .orElseThrow(() -> new RuntimeException("Faculty not found"));
                course.setFaculty(faculty);
            }

            Course updatedCourse = courseRepository.save(course);
            return ResponseEntity.ok(updatedCourse);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error updating course: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        try {
            Course course = courseRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Course not found"));

            course.setActive(false);
            courseRepository.save(course);

            return ResponseEntity.ok(new ApiResponse(true, "Course deactivated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error deactivating course: " + e.getMessage()));
        }
    }
}
