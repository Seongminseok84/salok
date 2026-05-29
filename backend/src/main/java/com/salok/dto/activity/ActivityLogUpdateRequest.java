package com.salok.dto.activity;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;

@Getter
public class ActivityLogUpdateRequest {
    private String subCategory;

    @NotBlank
    private String memo;
}
