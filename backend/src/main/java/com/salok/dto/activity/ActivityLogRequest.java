package com.salok.dto.activity;

import com.salok.domain.ActivityLog.Category;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;

import java.time.LocalDate;
import java.util.Map;

@Getter
public class ActivityLogRequest {

    @NotNull
    private LocalDate logDate;

    @NotNull
    private Category category;

    private String subCategory;

    // DIET 예시: {"items":[{"name":"닭가슴살","kcal":165}],"totalKcal":165}
    // EXERCISE 예시: {"sets":[{"exercise":"벤치프레스","reps":10,"weight":80}],"duration":60}
    private Map<String, Object> content;

    private String imageUrl;
}
