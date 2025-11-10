package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.dto.ApiResponse;
import com.studentmgmt.backend.dto.GradeRequest;
import com.studentmgmt.backend.model.Grade;
import com.studentmgmt.backend.model.Course;
import com.studentmgmt.backend.model.Faculty;
import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/grades")
public class GradeController {

    @Autowired
    private GradeRepository gradeRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<List<Grade>> getAllGrades() {
        return ResponseEntity.ok(gradeRepository.findAll());
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Grade>> getGradesByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(gradeRepository.findByStudentId(studentId));
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<List<Grade>> getGradesByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(gradeRepository.findByCourseId(courseId));
    }

    @GetMapping("/student/{studentId}/course/{courseId}")
    public ResponseEntity<List<Grade>> getGradesByStudentAndCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        return ResponseEntity.ok(gradeRepository.findByStudentAndCourse(student, course));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<?> addGrade(@RequestBody GradeRequest request) {
        try {
            Student student = studentRepository.findById(request.getStudentId())
                    .orElseThrow(() -> new RuntimeException("Student not found"));
            Course course = courseRepository.findById(request.getCourseId())
                    .orElseThrow(() -> new RuntimeException("Course not found"));

            // Get current faculty
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            var user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // try to find faculty profile by the user's email (fallback to username if
            // email missing)
            String email = user.getEmail() != null ? user.getEmail() : user.getUsername();
            Faculty faculty = facultyRepository.findByEmail(email).orElse(null);

            Grade grade = new Grade();
            grade.setStudent(student);
            grade.setCourse(course);
            grade.setExamType(request.getExamType());
            grade.setMarksObtained(request.getMarksObtained());
            grade.setTotalMarks(request.getTotalMarks());
            grade.setLetterGrade(request.getLetterGrade());
            grade.setGradePoint(request.getGradePoint());
            grade.setRemarks(request.getRemarks());
            grade.setGradedBy(faculty);

            Grade savedGrade = gradeRepository.save(grade);
            return ResponseEntity.ok(savedGrade);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error adding grade: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<?> updateGrade(@PathVariable Long id, @RequestBody GradeRequest request) {
        try {
            Grade grade = gradeRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Grade not found"));

            if (request.getMarksObtained() != null) {
                grade.setMarksObtained(request.getMarksObtained());
            }
            if (request.getTotalMarks() != null) {
                grade.setTotalMarks(request.getTotalMarks());
            }
            if (request.getLetterGrade() != null) {
                grade.setLetterGrade(request.getLetterGrade());
            }
            if (request.getGradePoint() != null) {
                grade.setGradePoint(request.getGradePoint());
            }
            if (request.getRemarks() != null) {
                grade.setRemarks(request.getRemarks());
            }

            Grade updatedGrade = gradeRepository.save(grade);
            return ResponseEntity.ok(updatedGrade);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error updating grade: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteGrade(@PathVariable Long id) {
        try {
            gradeRepository.deleteById(id);
            return ResponseEntity.ok(new ApiResponse(true, "Grade deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error deleting grade: " + e.getMessage()));
        }
    }
}
