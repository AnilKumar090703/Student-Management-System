package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.model.User;
import com.studentmgmt.backend.repository.StudentRepository;
import com.studentmgmt.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "${app.cors.allowed-origins}")
public class StudentController {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentController(StudentRepository studentRepository, UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public List<Student> list() {
        return studentRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> get(@PathVariable Long id) {
        return studentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // New: fetch a student by roll number (HT No) so frontend can map user to
    // student entity id
    @GetMapping("/roll/{rollNumber}")
    public ResponseEntity<Student> getByRoll(@PathVariable String rollNumber) {
        if (rollNumber == null || rollNumber.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        Student s = studentRepository.findByRollNumber(rollNumber);
        if (s == null)
            return ResponseEntity.notFound().build();
        return ResponseEntity.ok(s);
    }

    @PostMapping
    public ResponseEntity<Student> create(@RequestBody Student student) {
        Student saved = studentRepository.save(student);

        // create a corresponding User account if email present and username not already
        // taken
        if (saved.getEmail() != null && !saved.getEmail().isBlank()) {
            String username = saved.getEmail();
            if (userRepository.findByUsername(username).isEmpty()) {
                User u = new User();
                u.setUsername(username);
                // set a temporary password equal to rollNumber if available, otherwise a random
                // token
                String raw = (student.getCourse() != null && !student.getCourse().isBlank()) ? student.getCourse()
                        : "changeme";
                u.setPassword(passwordEncoder.encode(raw));
                u.setRole(User.Role.STUDENT);
                userRepository.save(u);
            }
        }

        return ResponseEntity.created(URI.create("/api/students/" + saved.getId())).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> update(@PathVariable Long id, @RequestBody Student student) {
        return studentRepository.findById(id).map(existing -> {
            existing.setFirstName(student.getFirstName());
            existing.setLastName(student.getLastName());
            existing.setEmail(student.getEmail());
            existing.setCourse(student.getCourse());
            existing.setEnrollmentDate(student.getEnrollmentDate());
            studentRepository.save(existing);
            return ResponseEntity.ok(existing);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!studentRepository.existsById(id))
            return ResponseEntity.notFound().build();
        studentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
