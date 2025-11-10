package com.studentmgmt.backend.dto;

public class AnnouncementRequest {
    private String title;
    private String content;
    private String type; // GENERAL, URGENT, EVENT, EXAM, HOLIDAY
    private String targetAudience; // ALL, STUDENTS, FACULTY, DEPARTMENT_SPECIFIC
    private String department;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getTargetAudience() {
        return targetAudience;
    }

    public void setTargetAudience(String targetAudience) {
        this.targetAudience = targetAudience;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }
}
