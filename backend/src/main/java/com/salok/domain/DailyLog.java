package com.salok.domain;

import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "daily_logs",
    uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "log_date"})
)
@Getter
@NoArgsConstructor
public class DailyLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long logId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private LocalDate logDate;

    private BigDecimal currentWeight;
    private BigDecimal muscleMass;
    private BigDecimal bodyFatPct;
    private BigDecimal bmr;

    @Column(columnDefinition = "TEXT")
    private String memo;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder
    public DailyLog(User user, LocalDate logDate, BigDecimal currentWeight,
                    BigDecimal muscleMass, BigDecimal bodyFatPct, BigDecimal bmr, String memo) {
        this.user = user;
        this.logDate = logDate;
        this.currentWeight = currentWeight;
        this.muscleMass = muscleMass;
        this.bodyFatPct = bodyFatPct;
        this.bmr = bmr;
        this.memo = memo;
    }

    public void update(BigDecimal currentWeight, BigDecimal muscleMass,
                       BigDecimal bodyFatPct, BigDecimal bmr, String memo) {
        this.currentWeight = currentWeight;
        this.muscleMass = muscleMass;
        this.bodyFatPct = bodyFatPct;
        this.bmr = bmr;
        this.memo = memo;
    }
}
