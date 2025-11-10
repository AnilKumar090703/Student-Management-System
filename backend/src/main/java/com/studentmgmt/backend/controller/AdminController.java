package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.model.Announcement;
import com.studentmgmt.backend.model.User;
import com.studentmgmt.backend.repository.AnnouncementRepository;
import com.studentmgmt.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "${app.cors.allowed-origins}")
public class AdminController {

    private final UserRepository userRepository;
    private final AnnouncementRepository announcementRepository;

    public AdminController(UserRepository userRepository, AnnouncementRepository announcementRepository) {
        this.userRepository = userRepository;
        this.announcementRepository = announcementRepository;
    }

    // Users
    @GetMapping("/users")
    public List<User> users() {
        return userRepository.findAll();
    }

    @PostMapping("/users")
    public ResponseEntity<User> createUser(@RequestBody User user) {
        User saved = userRepository.save(user);
        return ResponseEntity.created(URI.create("/api/admin/users/" + saved.getId())).body(saved);
    }

    // Announcements
    @GetMapping("/announcements")
    public List<Announcement> announcements() {
        return announcementRepository.findAll();
    }

    @PostMapping("/announcements")
    public ResponseEntity<Announcement> createAnnouncement(@RequestBody Announcement a) {
        a.setCreatedAt(LocalDateTime.now());
        Announcement saved = announcementRepository.save(a);
        return ResponseEntity.created(URI.create("/api/admin/announcements/" + saved.getId())).body(saved);
    }
}
