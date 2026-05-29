package com.salok.controller;

import com.salok.dto.ranking.WeeklyRankingEntry;
import com.salok.service.WeeklyRankingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ranking")
@RequiredArgsConstructor
public class WeeklyRankingController {

    private final WeeklyRankingService weeklyRankingService;

    /** weekOffset: 0=이번 주, -1=지난 주, ... */
    @GetMapping("/weekly")
    public ResponseEntity<List<WeeklyRankingEntry>> getWeeklyRanking(
            @RequestParam(defaultValue = "0") int weekOffset) {
        return ResponseEntity.ok(weeklyRankingService.getWeeklyRanking(weekOffset));
    }
}
