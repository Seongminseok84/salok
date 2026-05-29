package com.salok.service;

import com.salok.domain.DailyLog;
import com.salok.domain.User;
import com.salok.domain.UserGoal;
import com.salok.domain.UserGoal.GoalStatus;
import com.salok.domain.UserGoal.GoalType;
import com.salok.dto.DailyLogRequest;
import com.salok.dto.DailyLogResponse;
import com.salok.dto.WeeklyAchievementResponse;
import com.salok.repository.DailyLogRepository;
import com.salok.repository.UserGoalRepository;
import com.salok.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DailyLogService {

    private final DailyLogRepository dailyLogRepository;
    private final UserRepository userRepository;
    private final UserGoalRepository userGoalRepository;

    @Transactional
    public DailyLogResponse upsert(Long userId, DailyLogRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("사용자를 찾을 수 없습니다: " + userId));

        Optional<DailyLog> existing = dailyLogRepository.findByUserUserIdAndLogDate(userId, request.getLogDate());

        DailyLog log;
        if (existing.isPresent()) {
            log = existing.get();
            log.update(request.getCurrentWeight(), request.getMuscleMass(),
                       request.getBodyFatPct(), request.getBmr(), request.getMemo());
        } else {
            log = DailyLog.builder()
                    .user(user)
                    .logDate(request.getLogDate())
                    .currentWeight(request.getCurrentWeight())
                    .muscleMass(request.getMuscleMass())
                    .bodyFatPct(request.getBodyFatPct())
                    .bmr(request.getBmr())
                    .memo(request.getMemo())
                    .build();
            dailyLogRepository.save(log);
        }

        return new DailyLogResponse(log);
    }

    public DailyLogResponse findByDate(Long userId, LocalDate date) {
        DailyLog log = dailyLogRepository.findByUserUserIdAndLogDate(userId, date)
                .orElseThrow(() -> new NoSuchElementException("해당 날짜의 로그가 없습니다: " + date));
        return new DailyLogResponse(log);
    }

    public List<DailyLogResponse> findByDateRange(Long userId, LocalDate from, LocalDate to) {
        return dailyLogRepository
                .findByUserUserIdAndLogDateBetweenOrderByLogDate(userId, from, to)
                .stream()
                .map(DailyLogResponse::new)
                .toList();
    }

    /**
     * 특정 날짜가 속한 주(월~일)의 달성률을 계산합니다.
     * 현재 진행 중인 목표 기준으로 계산하며, 목표가 없으면 빈 Optional을 반환합니다.
     */
    public Optional<WeeklyAchievementResponse> calculateWeeklyAchievement(Long userId, LocalDate date) {
        UserGoal goal = userGoalRepository
                .findFirstByUserUserIdAndStatusOrderByCreatedAtDesc(userId, GoalStatus.IN_PROGRESS)
                .orElse(null);
        if (goal == null) return Optional.empty();

        LocalDate weekStart = date.with(DayOfWeek.MONDAY);
        LocalDate weekEnd = date.with(DayOfWeek.SUNDAY);
        LocalDate prevWeekEnd = weekStart.minusDays(1);

        BigDecimal prevValue = getRelevantValue(goal.getGoalType(), userId, prevWeekEnd);
        BigDecimal currValue = getRelevantValue(goal.getGoalType(), userId, weekEnd);

        if (prevValue == null || currValue == null) return Optional.empty();

        BigDecimal weeklyTarget = goal.weeklyTargetDelta();
        BigDecimal delta = computeDelta(goal.getGoalType(), prevValue, currValue);
        BigDecimal rate = weeklyTarget.compareTo(BigDecimal.ZERO) == 0
                ? BigDecimal.ZERO
                : delta.divide(weeklyTarget, 4, RoundingMode.HALF_UP);

        return Optional.of(WeeklyAchievementResponse.builder()
                .weekStart(weekStart)
                .weekEnd(weekEnd)
                .goalType(goal.getGoalType())
                .previousValue(prevValue)
                .currentValue(currValue)
                .weeklyTarget(weeklyTarget)
                .achievementRate(rate)
                .build());
    }

    /** 목표 유형에 맞는 가장 최근 측정값을 반환합니다. */
    public Optional<BigDecimal> getLatestRelevantValue(Long userId, GoalType goalType) {
        if (goalType == GoalType.MUSCLE) {
            return dailyLogRepository
                    .findTopByUserUserIdAndMuscleMassIsNotNullOrderByLogDateDesc(userId)
                    .map(DailyLog::getMuscleMass);
        }
        if (goalType == GoalType.FAT_LOSS) {
            return dailyLogRepository
                    .findTopByUserUserIdAndBodyFatPctIsNotNullOrderByLogDateDesc(userId)
                    .map(DailyLog::getBodyFatPct);
        }
        return dailyLogRepository
                .findTopByUserUserIdAndCurrentWeightIsNotNullOrderByLogDateDesc(userId)
                .map(DailyLog::getCurrentWeight);
    }

    private BigDecimal getRelevantValue(GoalType type, Long userId, LocalDate date) {
        return dailyLogRepository.findByUserUserIdAndLogDate(userId, date).map(log ->
                type == GoalType.MUSCLE ? log.getMuscleMass() : log.getCurrentWeight()
        ).orElse(null);
    }

    private BigDecimal computeDelta(GoalType type, BigDecimal prev, BigDecimal curr) {
        return switch (type) {
            case LOSS, FAT_LOSS -> prev.subtract(curr);
            case GAIN, MUSCLE   -> curr.subtract(prev);
        };
    }
}
