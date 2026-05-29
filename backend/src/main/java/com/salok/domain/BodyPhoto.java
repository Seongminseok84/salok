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

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PhotoCategory category;

    @Column(nullable = false)
    private String imageUrl;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum PhotoCategory { BODY, DIET, EXERCISE }

    @Builder
    public BodyPhoto(User user, LocalDate photoDate, PhotoCategory category, String imageUrl) {
        this.user = user;
        this.photoDate = photoDate;
        this.category = category != null ? category : PhotoCategory.BODY;
        this.imageUrl = imageUrl;
    }
}
