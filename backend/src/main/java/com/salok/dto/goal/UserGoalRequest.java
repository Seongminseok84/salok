package com.salok.dto.goal;

import com.salok.domain.UserGoal.GoalType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
public class UserGoalRequest {

    @NotNull
    private GoalType goalType;

    @NotNull
    private LocalDate startDate;

    @NotNull
    private LocalDate endDate;

    @NotNull
    @DecimalMin("1.0")
    private BigDecimal startWeight;

    @NotNull
    @DecimalMin("1.0")
    private BigDecimal targetWeight;
}
