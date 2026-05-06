package com.salok.service;

import com.salok.domain.ActivityLog;
import com.salok.domain.User;
import com.salok.dto.activity.ActivityLogRequest;
import com.salok.dto.activity.ActivityLogResponse;
import com.salok.repository.ActivityLogRepository;
import com.salok.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;

    @Transactional
    public ActivityLogResponse create(Long userId, ActivityLogRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("사용자를 찾을 수 없습니다: " + userId));

        ActivityLog log = ActivityLog.builder()
                .user(user)
                .logDate(request.getLogDate())
                .category(request.getCategory())
                .subCategory(request.getSubCategory())
                .content(request.getContent())
                .imageUrl(request.getImageUrl())
                .build();

        activityLogRepository.save(log);
        return new ActivityLogResponse(log);
    }

    public List<ActivityLogResponse> findByDate(Long userId, LocalDate date) {
        return activityLogRepository.findByUserUserIdAndLogDate(userId, date)
                .stream()
                .map(ActivityLogResponse::new)
                .toList();
    }

    public List<ActivityLogResponse> findByDateRange(Long userId, LocalDate from, LocalDate to) {
        return activityLogRepository.findByUserUserIdAndLogDateBetween(userId, from, to)
                .stream()
                .map(ActivityLogResponse::new)
                .toList();
    }

    @Transactional
    public void delete(Long userId, Long activityId) {
        ActivityLog log = activityLogRepository.findById(activityId)
                .orElseThrow(() -> new NoSuchElementException("기록을 찾을 수 없습니다: " + activityId));
        if (!log.getUser().getUserId().equals(userId)) {
            throw new IllegalArgumentException("해당 기록에 대한 권한이 없습니다.");
        }
        activityLogRepository.delete(log);
    }
}
