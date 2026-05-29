package com.salok.dto.user;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;

@Getter
public class UserProfileRequest {

    @NotBlank
    private String nickname;

    private Integer height;
    private String gender;
    private Integer age;
}
