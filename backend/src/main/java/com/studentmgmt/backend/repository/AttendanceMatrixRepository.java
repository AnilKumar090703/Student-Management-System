package com.studentmgmt.backend.repository;

import com.studentmgmt.backend.model.AttendanceMatrix;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttendanceMatrixRepository extends JpaRepository<AttendanceMatrix, Long> {
}
