package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.dto.AttendanceMatrixPayload;
import com.studentmgmt.backend.model.AttendanceMatrix;
import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.repository.AttendanceMatrixRepository;
import com.studentmgmt.backend.repository.StudentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/attendance/matrix")
@CrossOrigin(origins = "${app.cors.allowed-origins}")
public class AttendanceMatrixController {

    private final AttendanceMatrixRepository matrixRepository;
    private final StudentRepository studentRepository;

    public AttendanceMatrixController(AttendanceMatrixRepository matrixRepository,
            StudentRepository studentRepository) {
        this.matrixRepository = matrixRepository;
        this.studentRepository = studentRepository;
    }

    @PostMapping
    public ResponseEntity<?> receiveMatrix(@RequestBody AttendanceMatrixPayload payload) {
        List<AttendanceMatrix> saved = new ArrayList<>();
        int classesPerSubject = payload.getClassesPerSubject() == null ? 0 : payload.getClassesPerSubject();
        if (payload.getStudents() == null)
            return ResponseEntity.badRequest().body("no students");
        for (AttendanceMatrixPayload.StudentCounts sc : payload.getStudents()) {
            Student s = studentRepository.findByRollNumber(sc.getRollNumber());
            for (String subj : payload.getSubjects()) {
                Integer cnt = sc.getCounts() != null ? sc.getCounts().getOrDefault(subj, 0) : 0;
                AttendanceMatrix am = new AttendanceMatrix();
                if (s != null)
                    am.setStudent(s);
                am.setSubject(subj);
                am.setCountValue(cnt);
                am.setClassesPerSubject(classesPerSubject);
                am.setUpdatedAt(LocalDateTime.now());
                saved.add(am);
            }
        }
        List<AttendanceMatrix> out = matrixRepository.saveAll(saved);
        return ResponseEntity.created(URI.create("/api/attendance/matrix")).body(out.size() + " records");
    }

    @GetMapping
    public List<AttendanceMatrix> listAll() {
        return matrixRepository.findAll();
    }
}
