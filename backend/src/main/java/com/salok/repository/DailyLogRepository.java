package com.salok.repository;

import com.salok.domain.DailyLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyLogRepository extends JpaRepository<DailyLog, Long> {
    Optional<DailyLog> findByUserUserIdAndLogDate(Long userId, LocalDate logDate);
    List<DailyLog> findByUserUserIdAndLogDateBetweenOrderByLogDate(Long userId, LocalDate from, LocalDate to);
}
