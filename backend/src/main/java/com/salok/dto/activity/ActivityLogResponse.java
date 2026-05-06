package com.salok.dto.activity;

import com.salok.domain.ActivityLog;
import com.salok.domain.ActivityLog.Category;
import lombok.Getter;

import java.time.LocalDate;
import java.util.Map;

@Getter
public class ActivityLogResponse {
    private final Long activityId;
    private final LocalDate logDate;
    private final Category category;
    private final String subCategory;
    private final Map<String, Object> content;
    private final String imageUrl;

    public ActivityLogResponse(ActivityLog log) {
        this.activityId = log.getActivityId();
        this.logDate = log.getLogDate();
        this.category = log.getCategory();
        this.subCategory = log.getSubCategory();
        this.content = log.getContent();
        this.imageUrl = log.getImageUrl();
    }
}
