package com.salok.dto.photo;

import com.salok.domain.BodyPhoto;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
public class BodyPhotoResponse {
    private final Long photoId;
    private final LocalDate photoDate;
    private final String category;
    private final String imageUrl;
    private final LocalDateTime createdAt;

    public BodyPhotoResponse(BodyPhoto photo) {
        this.photoId = photo.getPhotoId();
        this.photoDate = photo.getPhotoDate();
        this.category = photo.getCategory().name();
        this.imageUrl = photo.getImageUrl();
        this.createdAt = photo.getCreatedAt();
    }
}
