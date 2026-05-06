package com.salok.dto.goal;

import com.salok.domain.UserGoal;
import com.salok.domain.UserGoal.GoalStatus;
import com.salok.domain.UserGoal.GoalType;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
public class UserGoalResponse {
    private final Long goalId;
    private final GoalType goalType;
    private final LocalDate startDate;
    private final LocalDate endDate;
    private final BigDecimal startWeight;
    private final BigDecimal targetWeight;
    private final BigDecimal weeklyTargetDelta;
    private final GoalStatus status;

    public UserGoalResponse(UserGoal goal) {
        this.goalId = goal.getGoalId();
        this.goalType = goal.getGoalType();
        this.startDate = goal.getStartDate();
        this.endDate = goal.getEndDate();
        this.startWeight = goal.getStartWeight();
        this.targetWeight = goal.getTargetWeight();
        this.weeklyTargetDelta = goal.weeklyTargetDelta();
        this.status = goal.getStatus();
    }
}
