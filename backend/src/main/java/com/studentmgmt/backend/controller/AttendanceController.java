package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.model.Attendance;
import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.repository.AttendanceRepository;
import com.studentmgmt.backend.repository.StudentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "${app.cors.allowed-origins}")
public class AttendanceController {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;

    public AttendanceController(AttendanceRepository attendanceRepository, StudentRepository studentRepository) {
        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
    }

    @GetMapping
    public List<Attendance> list() {
        return attendanceRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Attendance> record(@RequestBody Attendance a) {
        // ensure student exists if provided
        Student s = a.getStudent();
        if (s != null && s.getId() != null) {
            studentRepository.findById(s.getId()).ifPresent(a::setStudent);
        }
        Attendance saved = attendanceRepository.save(a);
        return ResponseEntity.created(URI.create("/api/attendance/" + saved.getId())).body(saved);
    }
}
