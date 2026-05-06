package com.salok.domain;

import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "body_photos",
    indexes = @Index(name = "idx_body_photo_user_date", columnList = "user_id, photo_date")
)
@Getter
@NoArgsConstructor
public class BodyPhoto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long photoId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private LocalDate photoDate;

    @Column(nullable = false)
    private String imageUrl;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder
    public BodyPhoto(User user, LocalDate photoDate, String imageUrl) {
        this.user = user;
        this.photoDate = photoDate;
        this.imageUrl = imageUrl;
    }
}
