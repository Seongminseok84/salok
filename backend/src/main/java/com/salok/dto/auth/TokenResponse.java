package com.salok.dto.auth;

import lombok.Getter;

@Getter
public class TokenResponse {
    private final String accessToken;
    private final String tokenType = "Bearer";
    private final Long userId;
    private final String nickname;

    public TokenResponse(String accessToken, Long userId, String nickname) {
        this.accessToken = accessToken;
        this.userId = userId;
        this.nickname = nickname;
    }
}
