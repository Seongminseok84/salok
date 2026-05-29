package com.salok.repository;

import com.salok.domain.DailyLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyLogRepository extends JpaRepository<DailyLog, Long> {
    Optional<DailyLog> findByUserUserIdAndLogDate(Long userId, LocalDate logDate);
    List<DailyLog> findByUserUserIdAndLogDateBetweenOrderByLogDate(Long userId, LocalDate from, LocalDate to);
    Optional<DailyLog> findTopByUserUserIdAndCurrentWeightIsNotNullOrderByLogDateDesc(Long userId);
    Optional<DailyLog> findTopByUserUserIdAndMuscleMassIsNotNullOrderByLogDateDesc(Long userId);

    // 주간 내기 — 이번 주 구간 내 마지막 기록
    Optional<DailyLog> findTopByUserUserIdAndLogDateBetweenAndCurrentWeightIsNotNullOrderByLogDateDesc(
            Long userId, LocalDate from, LocalDate to);
    Optional<DailyLog> findTopByUserUserIdAndLogDateBetweenAndMuscleMassIsNotNullOrderByLogDateDesc(
            Long userId, LocalDate from, LocalDate to);

    // 주간 내기 — 이번 주 시작 이전의 마지막 기록 (기준값)
    Optional<DailyLog> findTopByUserUserIdAndLogDateBeforeAndCurrentWeightIsNotNullOrderByLogDateDesc(
            Long userId, LocalDate before);
    Optional<DailyLog> findTopByUserUserIdAndLogDateBeforeAndMuscleMassIsNotNullOrderByLogDateDesc(
            Long userId, LocalDate before);

    // 체지방감량 목표용 — 주간 내기
    Optional<DailyLog> findTopByUserUserIdAndLogDateBetweenAndBodyFatPctIsNotNullOrderByLogDateDesc(
            Long userId, LocalDate from, LocalDate to);
    Optional<DailyLog> findTopByUserUserIdAndLogDateBeforeAndBodyFatPctIsNotNullOrderByLogDateDesc(
            Long userId, LocalDate before);

    Optional<DailyLog> findTopByUserUserIdAndBodyFatPctIsNotNullOrderByLogDateDesc(Long userId);
}
