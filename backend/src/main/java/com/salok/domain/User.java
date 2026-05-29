package com.salok.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    @Column(nullable = false, unique = true, length = 191)
    private String email;

    @Column(nullable = false, length = 50)
    private String nickname;

    @Column(nullable = false)
    private String password;

    private Integer height;

    @Column(length = 1)
    private String gender;

    @Column(columnDefinition = "tinyint")
    private Integer age;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public static User create(String email, String nickname, String encodedPassword) {
        User user = new User();
        user.email = email;
        user.nickname = nickname;
        user.password = encodedPassword;
        return user;
    }

    public void updateProfile(String nickname, Integer height, String gender, Integer age) {
        this.nickname = nickname;
        this.height = height;
        this.gender = gender;
        this.age = age;
    }

    public void changePassword(String encodedPassword) {
        this.password = encodedPassword;
    }
}
