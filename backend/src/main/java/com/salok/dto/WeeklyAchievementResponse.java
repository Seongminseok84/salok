package com.salok.dto;

import com.salok.domain.UserGoal.GoalType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class WeeklyAchievementResponse {
    private LocalDate weekStart;
    private LocalDate weekEnd;
    private GoalType goalType;
    private BigDecimal previousValue;
    private BigDecimal currentValue;
    private BigDecimal weeklyTarget;
    /** 0.0 ~ 1.0+ (1.0 = 100% 달성, 초과 달성 가능) */
    private BigDecimal achievementRate;
}
