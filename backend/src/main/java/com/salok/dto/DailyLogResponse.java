package com.salok.dto;

import com.salok.domain.DailyLog;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
public class DailyLogResponse {
    private final Long logId;
    private final LocalDate logDate;
    private final BigDecimal currentWeight;
    private final BigDecimal muscleMass;
    private final BigDecimal bodyFatPct;
    private final BigDecimal bmr;
    private final String memo;

    public DailyLogResponse(DailyLog log) {
        this.logId = log.getLogId();
        this.logDate = log.getLogDate();
        this.currentWeight = log.getCurrentWeight();
        this.muscleMass = log.getMuscleMass();
        this.bodyFatPct = log.getBodyFatPct();
        this.bmr = log.getBmr();
        this.memo = log.getMemo();
    }
}
