package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.model.Faculty;
import com.studentmgmt.backend.repository.FacultyRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/faculty")
@CrossOrigin(origins = "${app.cors.allowed-origins}")
public class FacultyController {

    private final FacultyRepository facultyRepository;

    public FacultyController(FacultyRepository facultyRepository) {
        this.facultyRepository = facultyRepository;
    }

    @GetMapping
    public List<Faculty> list() {
        return facultyRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Faculty> get(@PathVariable Long id) {
        return facultyRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Faculty> create(@RequestBody Faculty f) {
        Faculty saved = facultyRepository.save(f);
        return ResponseEntity.created(URI.create("/api/faculty/" + saved.getId())).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Faculty> update(@PathVariable Long id, @RequestBody Faculty f) {
        return facultyRepository.findById(id).map(existing -> {
            existing.setFirstName(f.getFirstName());
            existing.setLastName(f.getLastName());
            existing.setEmail(f.getEmail());
            existing.setDepartment(f.getDepartment());
            facultyRepository.save(existing);
            return ResponseEntity.ok(existing);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!facultyRepository.existsById(id))
            return ResponseEntity.notFound().build();
        facultyRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
