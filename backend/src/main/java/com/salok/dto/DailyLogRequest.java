package com.salok.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
public class DailyLogRequest {

    @NotNull
    private LocalDate logDate;

    private BigDecimal currentWeight;
    private BigDecimal muscleMass;
    private BigDecimal bodyFatPct;
    private BigDecimal bmr;
    private String memo;
}
