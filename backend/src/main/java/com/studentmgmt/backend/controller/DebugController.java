package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.repository.StudentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/debug")
@CrossOrigin(origins = "${app.cors.allowed-origins}")
public class DebugController {

    private final StudentRepository studentRepository;

    public DebugController(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @GetMapping("/students")
    public ResponseEntity<List<Student>> students() {
        return ResponseEntity.ok(studentRepository.findAll());
    }
}
