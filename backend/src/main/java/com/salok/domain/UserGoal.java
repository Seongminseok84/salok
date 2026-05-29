package com.salok.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "user_goals")
@Getter
@NoArgsConstructor
public class UserGoal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long goalId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private GoalType goalType;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    private BigDecimal startWeight;
    private BigDecimal targetWeight;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private GoalStatus status = GoalStatus.IN_PROGRESS;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public static UserGoal create(User user, GoalType goalType,
                                   LocalDate startDate, LocalDate endDate,
                                   BigDecimal startWeight, BigDecimal targetWeight) {
        if (!endDate.isAfter(startDate)) {
            throw new IllegalArgumentException("종료일은 시작일 이후여야 합니다.");
        }
        UserGoal goal = new UserGoal();
        goal.user = user;
        goal.goalType = goalType;
        goal.startDate = startDate;
        goal.endDate = endDate;
        goal.startWeight = startWeight;
        goal.targetWeight = targetWeight;
        return goal;
    }

    public void complete() {
        if (this.status != GoalStatus.IN_PROGRESS) {
            throw new IllegalStateException("진행 중인 목표만 완료 처리할 수 있습니다.");
        }
        this.status = GoalStatus.COMPLETED;
    }

    public void fail() {
        if (this.status != GoalStatus.IN_PROGRESS) {
            throw new IllegalStateException("진행 중인 목표만 실패 처리할 수 있습니다.");
        }
        this.status = GoalStatus.FAILED;
    }

    public void update(GoalType goalType, LocalDate startDate, LocalDate endDate,
                       BigDecimal startWeight, BigDecimal targetWeight) {
        if (this.status != GoalStatus.IN_PROGRESS) {
            throw new IllegalStateException("진행 중인 목표만 수정할 수 있습니다.");
        }
        if (!endDate.isAfter(startDate)) {
            throw new IllegalArgumentException("종료일은 시작일 이후여야 합니다.");
        }
        this.goalType = goalType;
        this.startDate = startDate;
        this.endDate = endDate;
        this.startWeight = startWeight;
        this.targetWeight = targetWeight;
    }

    /** 전체 목표 기간을 주 단위로 환산한 주간 목표량을 반환합니다. */
    public BigDecimal weeklyTargetDelta() {
        long totalDays = ChronoUnit.DAYS.between(startDate, endDate);
        double weeks = totalDays / 7.0;
        if (weeks == 0 || startWeight == null || targetWeight == null) {
            return BigDecimal.ZERO;
        }
        BigDecimal totalDelta = targetWeight.subtract(startWeight).abs();
        return totalDelta.divide(BigDecimal.valueOf(weeks), 2, java.math.RoundingMode.HALF_UP);
    }

    public enum GoalType { LOSS, GAIN, MUSCLE, FAT_LOSS }
    public enum GoalStatus { IN_PROGRESS, COMPLETED, FAILED }
}
