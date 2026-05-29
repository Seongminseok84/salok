package com.salok.controller;

import com.salok.dto.activity.ActivityLogRequest;
import com.salok.dto.activity.ActivityLogResponse;
import com.salok.dto.activity.ActivityLogUpdateRequest;
import com.salok.service.ActivityLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/activity-logs")
@RequiredArgsConstructor
public class ActivityLogController {

    private final ActivityLogService activityLogService;

    @PostMapping
    public ResponseEntity<ActivityLogResponse> create(
            @PathVariable Long userId,
            @RequestBody @Valid ActivityLogRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(activityLogService.create(userId, request));
    }

    /** 날짜 하루 조회 또는 기간 조회 — from/to 없으면 오늘 기준 */
    @GetMapping
    public ResponseEntity<List<ActivityLogResponse>> find(
            @PathVariable Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        if (from != null && to != null) {
            return ResponseEntity.ok(activityLogService.findByDateRange(userId, from, to));
        }
        LocalDate target = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(activityLogService.findByDate(userId, target));
    }

    @PatchMapping("/{activityId}")
    public ResponseEntity<ActivityLogResponse> update(
            @PathVariable Long userId,
            @PathVariable Long activityId,
            @RequestBody @Valid ActivityLogUpdateRequest request) {
        return ResponseEntity.ok(activityLogService.update(userId, activityId, request));
    }

    @DeleteMapping("/{activityId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long userId,
            @PathVariable Long activityId) {
        activityLogService.delete(userId, activityId);
        return ResponseEntity.noContent().build();
    }
}
