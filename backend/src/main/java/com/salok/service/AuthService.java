package com.salok.service;

import com.salok.domain.User;
import com.salok.dto.auth.LoginRequest;
import com.salok.dto.auth.SignupRequest;
import com.salok.dto.auth.TokenResponse;
import com.salok.repository.UserRepository;
import com.salok.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    @Transactional
    public TokenResponse signup(SignupRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("이미 사용 중인 이메일입니다.");
        }
        User user = User.create(
                request.getEmail(),
                request.getNickname(),
                passwordEncoder.encode(request.getPassword())
        );
        userRepository.save(user);
        String token = tokenProvider.generateToken(user.getUserId(), user.getEmail());
        return new TokenResponse(token, user.getUserId(), user.getNickname());
    }

    public TokenResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("이메일 또는 비밀번호가 올바르지 않습니다."));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("이메일 또는 비밀번호가 올바르지 않습니다.");
        }
        String token = tokenProvider.generateToken(user.getUserId(), user.getEmail());
        return new TokenResponse(token, user.getUserId(), user.getNickname());
    }
}
