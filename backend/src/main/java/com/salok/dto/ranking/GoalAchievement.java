package com.salok.dto.ranking;

import com.salok.domain.UserGoal.GoalType;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.math.BigDecimal;

@Getter
@RequiredArgsConstructor
public class GoalAchievement {
    private final GoalType goalType;
    private final BigDecimal weeklyTarget;  // 주당 목표 변화량 (항상 양수)
    private final BigDecimal weeklyActual;  // 실제 변화량 (null = 기록 없음)
    private final double achievementRate;   // 0~200 (%)
    private final String result;            // SUCCESS / FAIL / NO_RECORD
}
