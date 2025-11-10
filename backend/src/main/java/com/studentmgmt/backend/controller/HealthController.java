package com.studentmgmt.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
// Explicit origin to satisfy allowCredentials=true without wildcard
@CrossOrigin(origins = "http://localhost:3000")
public class HealthController {

    @GetMapping("/public")
    public ResponseEntity<String> publicHealth() {
        return ResponseEntity.ok("OK");
    }
}
