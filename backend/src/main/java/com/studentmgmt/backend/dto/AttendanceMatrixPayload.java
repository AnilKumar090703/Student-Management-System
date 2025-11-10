package com.studentmgmt.backend.dto;

import java.util.List;
import java.util.Map;

public class AttendanceMatrixPayload {
    private Integer classesPerSubject;
    private List<String> subjects;
    private List<StudentCounts> students;

    public static class StudentCounts {
        private String rollNumber;
        private String name;
        private Map<String, Integer> counts;

        public String getRollNumber() {
            return rollNumber;
        }

        public void setRollNumber(String rollNumber) {
            this.rollNumber = rollNumber;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public Map<String, Integer> getCounts() {
            return counts;
        }

        public void setCounts(Map<String, Integer> counts) {
            this.counts = counts;
        }
    }

    public Integer getClassesPerSubject() {
        return classesPerSubject;
    }

    public void setClassesPerSubject(Integer classesPerSubject) {
        this.classesPerSubject = classesPerSubject;
    }

    public List<String> getSubjects() {
        return subjects;
    }

    public void setSubjects(List<String> subjects) {
        this.subjects = subjects;
    }

    public List<StudentCounts> getStudents() {
        return students;
    }

    public void setStudents(List<StudentCounts> students) {
        this.students = students;
    }
}
