package com.studentmgmt.backend.dto;

import com.studentmgmt.backend.model.Student;

public class AuthResponse {
    private String token;
    private String role;
    private Student student;

    public AuthResponse() {
    }

    public AuthResponse(String token, String role, Student student) {
        this.token = token;
        this.role = role;
        this.student = student;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }
}
