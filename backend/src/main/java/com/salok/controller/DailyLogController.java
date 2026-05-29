package com.salok.controller;

import com.salok.domain.UserGoal.GoalType;
import com.salok.dto.DailyLogRequest;
import com.salok.dto.DailyLogResponse;
import com.salok.dto.WeeklyAchievementResponse;
import com.salok.service.DailyLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users/{userId}/daily-logs")
@RequiredArgsConstructor
public class DailyLogController {

    private final DailyLogService dailyLogService;

    /** 일일 지표 등록 또는 수정 (같은 날짜 중복 허용 — upsert) */
    @PutMapping
    public ResponseEntity<DailyLogResponse> upsert(
            @PathVariable Long userId,
            @RequestBody @Valid DailyLogRequest request) {
        return ResponseEntity.ok(dailyLogService.upsert(userId, request));
    }

    /** 특정 날짜 조회 */
    @GetMapping("/{date}")
    public ResponseEntity<DailyLogResponse> findByDate(
            @PathVariable Long userId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(dailyLogService.findByDate(userId, date));
    }

    /** 기간 조회 */
    @GetMapping
    public ResponseEntity<List<DailyLogResponse>> findByRange(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(dailyLogService.findByDateRange(userId, from, to));
    }

    /** 목표 유형 기준 가장 최근 측정값 조회 */
    @GetMapping("/latest-value")
    public ResponseEntity<Map<String, BigDecimal>> getLatestValue(
            @PathVariable Long userId,
            @RequestParam GoalType goalType) {
        return dailyLogService.getLatestRelevantValue(userId, goalType)
                .map(v -> ResponseEntity.ok(Map.of("value", v)))
                .orElse(ResponseEntity.noContent().build());
    }

    /** 주간 달성률 조회 (date가 속한 주 기준) */
    @GetMapping("/weekly-achievement")
    public ResponseEntity<WeeklyAchievementResponse> weeklyAchievement(
            @PathVariable Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate target = date != null ? date : LocalDate.now();
        return dailyLogService.calculateWeeklyAchievement(userId, target)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }
}
