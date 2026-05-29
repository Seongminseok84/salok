package com.salok.repository;

import com.salok.domain.UserGoal;
import com.salok.domain.UserGoal.GoalStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserGoalRepository extends JpaRepository<UserGoal, Long> {
    Optional<UserGoal> findFirstByUserUserIdAndStatusOrderByCreatedAtDesc(Long userId, GoalStatus status);
    List<UserGoal> findByUserUserIdAndStatus(Long userId, GoalStatus status);
    List<UserGoal> findByUserUserId(Long userId);
    List<UserGoal> findByStatus(GoalStatus status);
}
