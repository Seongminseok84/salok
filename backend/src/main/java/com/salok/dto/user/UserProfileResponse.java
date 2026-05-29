package com.salok.dto.user;

import com.salok.domain.User;
import lombok.Getter;

@Getter
public class UserProfileResponse {
    private final Long userId;
    private final String email;
    private final String nickname;
    private final Integer height;
    private final String gender;
    private final Integer age;

    public UserProfileResponse(User user) {
        this.userId   = user.getUserId();
        this.email    = user.getEmail();
        this.nickname = user.getNickname();
        this.height   = user.getHeight();
        this.gender   = user.getGender();
        this.age      = user.getAge();
    }
}
