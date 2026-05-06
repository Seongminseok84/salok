package com.salok.repository;

import com.salok.domain.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findByUserUserIdAndLogDate(Long userId, LocalDate logDate);
    List<ActivityLog> findByUserUserIdAndLogDateBetween(Long userId, LocalDate from, LocalDate to);
}
