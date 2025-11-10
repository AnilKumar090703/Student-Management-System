package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.model.Feedback;
import com.studentmgmt.backend.model.Faculty;
import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.repository.FeedbackRepository;
import com.studentmgmt.backend.repository.FacultyRepository;
import com.studentmgmt.backend.repository.StudentRepository;
import com.studentmgmt.backend.dto.FeedbackRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/feedback")
@CrossOrigin(origins = "${app.cors.allowed-origins}")
public class FeedbackController {

    private final FeedbackRepository feedbackRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;

    public FeedbackController(FeedbackRepository feedbackRepository, StudentRepository studentRepository,
            FacultyRepository facultyRepository) {
        this.feedbackRepository = feedbackRepository;
        this.studentRepository = studentRepository;
        this.facultyRepository = facultyRepository;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Feedback> list() {
        return feedbackRepository.findAll();
    }

    @PostMapping
    // allow any authenticated user to submit feedback (students primarily)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Feedback> create(@RequestBody FeedbackRequest req) {
        Feedback f = new Feedback();
        // try to associate authenticated student
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Student s = studentRepository.findByRollNumber(username);
        if (s == null)
            s = studentRepository.findByEmail(username);
        if (s != null)
            f.setStudent(s);

        if (req.getFacultyId() != null) {
            facultyRepository.findById(req.getFacultyId()).ifPresent(f::setFaculty);
        }

        // compose message: include selected course code/name if provided in comments or
        // as free text
        String message = "";
        if (req.getComments() != null)
            message = req.getComments();
        if (req.getRating() != null)
            message = "Rating: " + req.getRating() + "\n" + message;
        if (req.getFeedbackType() != null)
            message = "Type: " + req.getFeedbackType() + "\n" + message;

        f.setMessage(message);
        f.setCreatedAt(java.time.LocalDateTime.now());

        Feedback saved = feedbackRepository.save(f);
        return ResponseEntity.created(URI.create("/api/feedback/" + saved.getId())).body(saved);
    }
}
