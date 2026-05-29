package com.salok.controller;

import com.salok.dto.goal.UserGoalRequest;
import com.salok.dto.goal.UserGoalResponse;
import com.salok.service.UserGoalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/goals")
@RequiredArgsConstructor
public class UserGoalController {

    private final UserGoalService userGoalService;

    @PostMapping
    public ResponseEntity<UserGoalResponse> create(
            @PathVariable Long userId,
            @RequestBody @Valid UserGoalRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userGoalService.create(userId, request));
    }

    @GetMapping
    public ResponseEntity<List<UserGoalResponse>> findAll(@PathVariable Long userId) {
        return ResponseEntity.ok(userGoalService.findAll(userId));
    }

    @GetMapping("/active")
    public ResponseEntity<List<UserGoalResponse>> findActive(@PathVariable Long userId) {
        return ResponseEntity.ok(userGoalService.findAllActive(userId));
    }

    @PutMapping("/{goalId}")
    public ResponseEntity<UserGoalResponse> update(
            @PathVariable Long userId,
            @PathVariable Long goalId,
            @RequestBody @Valid UserGoalRequest request) {
        return ResponseEntity.ok(userGoalService.update(userId, goalId, request));
    }

    @PatchMapping("/{goalId}/complete")
    public ResponseEntity<UserGoalResponse> complete(
            @PathVariable Long userId,
            @PathVariable Long goalId) {
        return ResponseEntity.ok(userGoalService.complete(userId, goalId));
    }

    @PatchMapping("/{goalId}/fail")
    public ResponseEntity<UserGoalResponse> fail(
            @PathVariable Long userId,
            @PathVariable Long goalId) {
        return ResponseEntity.ok(userGoalService.fail(userId, goalId));
    }
}
