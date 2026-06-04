package com.salok.service;

import com.salok.domain.DailyLog;
import com.salok.domain.UserGoal;
import com.salok.domain.UserGoal.GoalStatus;
import com.salok.domain.UserGoal.GoalType;
import com.salok.dto.ranking.GoalAchievement;
import com.salok.dto.ranking.WeeklyRankingEntry;
import com.salok.repository.DailyLogRepository;
import com.salok.repository.UserGoalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WeeklyRankingService {

    private final UserGoalRepository userGoalRepository;
    private final DailyLogRepository dailyLogRepository;

    public List<WeeklyRankingEntry> getWeeklyRanking(int weekOffset) {
        LocalDate today = LocalDate.now();

        List<UserGoal> allActive = userGoalRepository.findByStatus(GoalStatus.IN_PROGRESS);

        Map<Long, List<UserGoal>> byUser = allActive.stream()
                .collect(Collectors.groupingBy(g -> g.getUser().getUserId()));

        List<WeeklyRankingEntry> entries = new ArrayList<>();

        for (Map.Entry<Long, List<UserGoal>> entry : byUser.entrySet()) {
            Long userId = entry.getKey();
            List<UserGoal> userGoals = entry.getValue();
            String nickname = userGoals.get(0).getUser().getNickname();

            // 사용자의 가장 이른 목표 시작일 기준으로 주차 계산
            LocalDate earliestGoalStart = userGoals.stream()
                    .map(UserGoal::getStartDate)
                    .min(LocalDate::compareTo)
                    .orElseThrow();

            long currentWeekIdx = ChronoUnit.DAYS.between(earliestGoalStart, today) / 7;
            long targetWeekIdx  = currentWeekIdx + weekOffset;

            if (targetWeekIdx < 0) continue; // 목표 시작 전 주

            int weekNumber     = (int) targetWeekIdx + 1;
            LocalDate weekStart = earliestGoalStart.plusDays(targetWeekIdx * 7);
            LocalDate weekEnd   = weekStart.plusDays(6);

            List<GoalAchievement> achievements = new ArrayList<>();

            for (UserGoal goal : userGoals) {
                // 이 주가 목표 기간과 겹치지 않으면 skip
                if (weekStart.isAfter(goal.getEndDate()) || weekEnd.isBefore(goal.getStartDate())) continue;

                LocalDate rangeEnd = weekEnd;
                if (goal.getEndDate().isBefore(rangeEnd)) rangeEnd = goal.getEndDate();
                if (today.isBefore(rangeEnd)) rangeEnd = today;

                achievements.add(calcAchievement(goal, userId, weekStart, rangeEnd));
            }

            if (achievements.isEmpty()) continue;

            double overallRate = achievements.stream()
                    .mapToDouble(GoalAchievement::getAchievementRate)
                    .average().orElse(0.0);
            overallRate = Math.round(overallRate * 10.0) / 10.0;

            String overallResult = overallRate >= 100.0 ? "SUCCESS" : "FAIL";
            entries.add(new WeeklyRankingEntry(userId, nickname, achievements,
                    overallRate, overallResult, weekStart, weekEnd, weekNumber));
        }

        // 달성률 높은 순 정렬 후 순위 부여
        entries.sort((a, b) -> Double.compare(b.getOverallAchievementRate(), a.getOverallAchievementRate()));
        for (int i = 0; i < entries.size(); i++) {
            entries.get(i).setRank(i + 1);
        }

        return entries;
    }

    private GoalAchievement calcAchievement(UserGoal goal, Long userId,
                                             LocalDate monday, LocalDate rangeEnd) {
        BigDecimal weeklyTarget = goal.weeklyTargetDelta();

        // 이번 주 마지막 기록
        Optional<BigDecimal> thisWeek = getWeekValue(userId, goal.getGoalType(), monday, rangeEnd);

        if (thisWeek.isEmpty()) {
            // 기록 없음 → 실패 처리
            return new GoalAchievement(goal.getGoalType(), weeklyTarget, null, 0.0, "NO_RECORD");
        }

        // 이번 주 시작 전 마지막 기록 (없으면 목표 시작 기준값 사용)
        BigDecimal base = getPrevValue(userId, goal.getGoalType(), monday)
                .orElse(goal.getStartWeight());

        BigDecimal actual = computeActual(goal.getGoalType(), base, thisWeek.get());

        double rate = weeklyTarget.compareTo(BigDecimal.ZERO) == 0
                ? 0.0
                : actual.doubleValue() / weeklyTarget.doubleValue() * 100.0;
        rate = Math.max(0.0, Math.min(rate, 200.0)); // 0~200% 범위로 제한
        rate = Math.round(rate * 10.0) / 10.0;

        String result = rate >= 100.0 ? "SUCCESS" : "FAIL";
        return new GoalAchievement(goal.getGoalType(), weeklyTarget, actual, rate, result);
    }

    private Optional<BigDecimal> getWeekValue(Long userId, GoalType type,
                                               LocalDate from, LocalDate to) {
        if (type == GoalType.MUSCLE) {
            return dailyLogRepository
                    .findTopByUserUserIdAndLogDateBetweenAndMuscleMassIsNotNullOrderByLogDateDesc(userId, from, to)
                    .map(DailyLog::getMuscleMass);
        }
        if (type == GoalType.FAT_LOSS) {
            return dailyLogRepository
                    .findTopByUserUserIdAndLogDateBetweenAndBodyFatPctIsNotNullOrderByLogDateDesc(userId, from, to)
                    .map(DailyLog::getBodyFatPct);
        }
        return dailyLogRepository
                .findTopByUserUserIdAndLogDateBetweenAndCurrentWeightIsNotNullOrderByLogDateDesc(userId, from, to)
                .map(DailyLog::getCurrentWeight);
    }

    private Optional<BigDecimal> getPrevValue(Long userId, GoalType type, LocalDate before) {
        if (type == GoalType.MUSCLE) {
            return dailyLogRepository
                    .findTopByUserUserIdAndLogDateBeforeAndMuscleMassIsNotNullOrderByLogDateDesc(userId, before)
                    .map(DailyLog::getMuscleMass);
        }
        if (type == GoalType.FAT_LOSS) {
            return dailyLogRepository
                    .findTopByUserUserIdAndLogDateBeforeAndBodyFatPctIsNotNullOrderByLogDateDesc(userId, before)
                    .map(DailyLog::getBodyFatPct);
        }
        return dailyLogRepository
                .findTopByUserUserIdAndLogDateBeforeAndCurrentWeightIsNotNullOrderByLogDateDesc(userId, before)
                .map(DailyLog::getCurrentWeight);
    }

    /** LOSS/FAT_LOSS: 줄어든 만큼 양수, GAIN/MUSCLE: 늘어난 만큼 양수 */
    private BigDecimal computeActual(GoalType type, BigDecimal base, BigDecimal current) {
        return (type == GoalType.LOSS || type == GoalType.FAT_LOSS)
                ? base.subtract(current)
                : current.subtract(base);
    }
}
