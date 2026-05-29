package com.salok.dto.ranking;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

@Getter
public class WeeklyRankingEntry {
    private final Long userId;
    private final String nickname;
    private final List<GoalAchievement> goals;
    private final double overallAchievementRate;
    private final String overallResult;   // SUCCESS / FAIL
    private final LocalDate weekStart;
    private final LocalDate weekEnd;
    private final int weekNumber;         // 1주차, 2주차, ...

    @Setter
    private int rank;

    public WeeklyRankingEntry(Long userId, String nickname, List<GoalAchievement> goals,
                              double overallAchievementRate, String overallResult,
                              LocalDate weekStart, LocalDate weekEnd, int weekNumber) {
        this.userId = userId;
        this.nickname = nickname;
        this.goals = goals;
        this.overallAchievementRate = overallAchievementRate;
        this.overallResult = overallResult;
        this.weekStart = weekStart;
        this.weekEnd = weekEnd;
        this.weekNumber = weekNumber;
    }
}
