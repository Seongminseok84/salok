package com.salok.service;

import com.salok.domain.User;
import com.salok.domain.UserGoal;
import com.salok.domain.UserGoal.GoalStatus;
import com.salok.dto.goal.UserGoalRequest;
import com.salok.dto.goal.UserGoalResponse;
import com.salok.repository.UserGoalRepository;
import com.salok.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserGoalService {

    private final UserGoalRepository userGoalRepository;
    private final UserRepository userRepository;

    @Transactional
    public UserGoalResponse create(Long userId, UserGoalRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("사용자를 찾을 수 없습니다: " + userId));

        // 진행 중인 목표가 있으면 새 목표 생성 불가
        userGoalRepository.findFirstByUserUserIdAndStatusOrderByCreatedAtDesc(userId, GoalStatus.IN_PROGRESS)
                .ifPresent(g -> { throw new IllegalStateException("이미 진행 중인 목표가 있습니다. 완료 또는 포기 처리 후 새 목표를 설정하세요."); });

        UserGoal goal = UserGoal.create(
                user,
                request.getGoalType(),
                request.getStartDate(),
                request.getEndDate(),
                request.getStartWeight(),
                request.getTargetWeight()
        );
        userGoalRepository.save(goal);
        return new UserGoalResponse(goal);
    }

    public List<UserGoalResponse> findAll(Long userId) {
        return userGoalRepository.findByUserUserId(userId)
                .stream()
                .map(UserGoalResponse::new)
                .toList();
    }

    public UserGoalResponse findActive(Long userId) {
        return userGoalRepository
                .findFirstByUserUserIdAndStatusOrderByCreatedAtDesc(userId, GoalStatus.IN_PROGRESS)
                .map(UserGoalResponse::new)
                .orElseThrow(() -> new NoSuchElementException("현재 진행 중인 목표가 없습니다."));
    }

    @Transactional
    public UserGoalResponse complete(Long userId, Long goalId) {
        UserGoal goal = findGoalOfUser(userId, goalId);
        goal.complete();
        return new UserGoalResponse(goal);
    }

    @Transactional
    public UserGoalResponse fail(Long userId, Long goalId) {
        UserGoal goal = findGoalOfUser(userId, goalId);
        goal.fail();
        return new UserGoalResponse(goal);
    }

    private UserGoal findGoalOfUser(Long userId, Long goalId) {
        UserGoal goal = userGoalRepository.findById(goalId)
                .orElseThrow(() -> new NoSuchElementException("목표를 찾을 수 없습니다: " + goalId));
        if (!goal.getUser().getUserId().equals(userId)) {
            throw new IllegalArgumentException("해당 목표에 대한 권한이 없습니다.");
        }
        return goal;
    }
}
