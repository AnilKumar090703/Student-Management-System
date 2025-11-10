package com.studentmgmt.backend.repository;

import com.studentmgmt.backend.model.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findByActiveTrueOrderByCreatedAtDesc();

    List<Announcement> findByType(Announcement.AnnouncementType type);
}
