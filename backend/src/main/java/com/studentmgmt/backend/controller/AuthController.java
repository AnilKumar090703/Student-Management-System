package com.studentmgmt.backend.controller;

import com.studentmgmt.backend.dto.AuthResponse;
import com.studentmgmt.backend.dto.LoginRequest;
import com.studentmgmt.backend.dto.RegisterRequest;
import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.model.User;
import com.studentmgmt.backend.repository.StudentRepository;
import com.studentmgmt.backend.repository.UserRepository;
import com.studentmgmt.backend.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "${app.cors.allowed-origins}")
public class AuthController {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final org.springframework.security.authentication.AuthenticationManager authenticationManager;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Autowired
    public AuthController(StudentRepository studentRepository, UserRepository userRepository, JwtUtil jwtUtil,
            org.springframework.security.authentication.AuthenticationManager authenticationManager,
            org.springframework.security.crypto.password.PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        // Username/password login
        if (req.getUsername() != null && req.getPassword() != null) {
            try {
                org.springframework.security.authentication.UsernamePasswordAuthenticationToken authToken = new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                        req.getUsername(), req.getPassword());
                authenticationManager.authenticate(authToken);
            } catch (Exception e) {
                return ResponseEntity.status(401).body("Invalid username or password");
            }

            User user = userRepository.findByUsername(req.getUsername()).orElse(null);
            if (user == null)
                return ResponseEntity.status(401).body("User not found");

            String token = jwtUtil.generateToken(user.getUsername(),
                    user.getRole() == null ? "USER" : user.getRole().name());

            // If this user is a student, try to attach Student profile (by rollNumber or
            // email)
            Student student = studentRepository.findByRollNumber(user.getUsername());
            if (student == null) {
                student = studentRepository.findByEmail(user.getUsername());
            }

            return ResponseEntity.ok(new AuthResponse(token,
                    (user.getRole() == null) ? "USER" : user.getRole().name(), student));
        }

        // Legacy rollNumber-only login (keep for compatibility)
        if (req.getRollNumber() == null) {
            return ResponseEntity.badRequest().body("Roll number or username/password required");
        }
        Student student = studentRepository.findByRollNumber(req.getRollNumber());
        if (student == null) {
            return ResponseEntity.status(401).body("Invalid roll number");
        }
        String token = jwtUtil.generateToken(student.getId(), student.getRollNumber());
        return ResponseEntity.ok(new AuthResponse(token, "STUDENT", student));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (req.getEmail() == null || req.getPassword() == null) {
            return ResponseEntity.badRequest().body("email and password required");
        }

        // avoid duplicate usernames/emails
        String username = (req.getUsername() != null && !req.getUsername().isBlank()) ? req.getUsername()
                : req.getEmail();
        if (userRepository.existsByUsername(username) || userRepository.existsByEmail(req.getEmail())) {
            return ResponseEntity.status(409).body("username or email already exists");
        }

        User u = new User();
        u.setUsername(username);
        u.setEmail(req.getEmail());
        u.setPassword(passwordEncoder.encode(req.getPassword()));
        // Set role from request, default to STUDENT if not provided
        String roleStr = (req.getRole() != null) ? req.getRole() : "STUDENT";
        try {
            u.setRole(User.Role.valueOf(roleStr.toUpperCase()));
        } catch (Exception ex) {
            u.setRole(User.Role.STUDENT);
        }
        userRepository.save(u);

        // If student, create Student record
        if (u.getRole() == User.Role.STUDENT) {
            try {
                Student s = new Student();
                s.setRollNumber(req.getRollNumber());
                s.setFirstName(req.getFirstName() != null ? req.getFirstName() : "");
                s.setLastName(req.getLastName() != null ? req.getLastName() : "");
                s.setEmail(req.getEmail());
                s.setCourse(req.getCourse());
                s.setDepartment(req.getDepartment());
                s.setYear(req.getYear());
                s.setSemester(req.getSemester());
                if (req.getDateOfBirth() != null && !req.getDateOfBirth().isBlank()) {
                    try {
                        s.setDateOfBirth(java.time.LocalDate.parse(req.getDateOfBirth()));
                    } catch (Exception ex) {
                        // ignore parse error; leave null
                    }
                }
                s.setGender(req.getGender());
                s.setAddress(req.getAddress());
                s.setEnrollmentDate(java.time.LocalDate.now());
                studentRepository.save(s);
            } catch (Exception ex) {
                // If student save fails, rollback user? For now, return partial created
                return ResponseEntity.status(500)
                        .body("User created but failed to create student profile: " + ex.getMessage());
            }
        }

        return ResponseEntity.created(java.net.URI.create("/api/auth/users/" + u.getId())).body("created");
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader(value = "Authorization", required = false) String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing token");
        }
        String token = authorizationHeader.substring(7);
        if (!jwtUtil.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }
        // token may contain username/role or legacy rollNumber
        String username = jwtUtil.getUsernameFromToken(token);
        Student student = null;
        if (username != null) {
            // try to find student by username -> email or rollNumber
            student = studentRepository.findByRollNumber(username);
            if (student == null)
                student = studentRepository.findByEmail(username);
        } else {
            String rollNumber = jwtUtil.getRollNumberFromToken(token);
            student = studentRepository.findByRollNumber(rollNumber);
        }
        if (student == null) {
            return ResponseEntity.status(401).body("Student not found");
        }
        return ResponseEntity.ok(student);
    }
}
