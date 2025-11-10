package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.dto.ApiResponse;
import com.studentmgmt.backend.dto.AnnouncementRequest;
import com.studentmgmt.backend.model.Announcement;
import com.studentmgmt.backend.model.User;
import com.studentmgmt.backend.repository.AnnouncementRepository;
import com.studentmgmt.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    @Autowired
    private AnnouncementRepository announcementRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<Announcement>> getAllActiveAnnouncements() {
        return ResponseEntity.ok(announcementRepository.findByActiveTrueOrderByCreatedAtDesc());
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Announcement>> getAllAnnouncements() {
        return ResponseEntity.ok(announcementRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getAnnouncementById(@PathVariable Long id) {
        return announcementRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<List<Announcement>> getAnnouncementsByType(@PathVariable String type) {
        Announcement.AnnouncementType announcementType = Announcement.AnnouncementType.valueOf(type.toUpperCase());
        return ResponseEntity.ok(announcementRepository.findByType(announcementType));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<?> createAnnouncement(@RequestBody AnnouncementRequest request) {
        try {
            // Get current user
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Announcement announcement = new Announcement();
            announcement.setTitle(request.getTitle());
            announcement.setContent(request.getContent());
            announcement.setType(Announcement.AnnouncementType.valueOf(request.getType().toUpperCase()));
            announcement
                    .setTargetAudience(Announcement.TargetAudience.valueOf(request.getTargetAudience().toUpperCase()));
            announcement.setDepartment(request.getDepartment());
            announcement.setCreatedBy(user);
            announcement.setActive(true);

            Announcement savedAnnouncement = announcementRepository.save(announcement);
            return ResponseEntity.ok(savedAnnouncement);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error creating announcement: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateAnnouncement(@PathVariable Long id, @RequestBody AnnouncementRequest request) {
        try {
            Announcement announcement = announcementRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Announcement not found"));

            if (request.getTitle() != null) {
                announcement.setTitle(request.getTitle());
            }
            if (request.getContent() != null) {
                announcement.setContent(request.getContent());
            }
            if (request.getType() != null) {
                announcement.setType(Announcement.AnnouncementType.valueOf(request.getType().toUpperCase()));
            }
            if (request.getTargetAudience() != null) {
                announcement.setTargetAudience(
                        Announcement.TargetAudience.valueOf(request.getTargetAudience().toUpperCase()));
            }
            if (request.getDepartment() != null) {
                announcement.setDepartment(request.getDepartment());
            }

            Announcement updatedAnnouncement = announcementRepository.save(announcement);
            return ResponseEntity.ok(updatedAnnouncement);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error updating announcement: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteAnnouncement(@PathVariable Long id) {
        try {
            Announcement announcement = announcementRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Announcement not found"));

            announcement.setActive(false);
            announcementRepository.save(announcement);

            return ResponseEntity.ok(new ApiResponse(true, "Announcement deactivated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Error deactivating announcement: " + e.getMessage()));
        }
    }
}
