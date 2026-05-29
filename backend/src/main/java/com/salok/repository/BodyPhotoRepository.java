package com.salok.repository;

import com.salok.domain.BodyPhoto;
import com.salok.domain.BodyPhoto.PhotoCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface BodyPhotoRepository extends JpaRepository<BodyPhoto, Long> {
    List<BodyPhoto> findByUserUserIdAndCategoryAndPhotoDateOrderByCreatedAtDesc(
            Long userId, PhotoCategory category, LocalDate date);

    List<BodyPhoto> findByUserUserIdAndCategoryAndPhotoDateBetweenOrderByPhotoDateDescCreatedAtDesc(
            Long userId, PhotoCategory category, LocalDate from, LocalDate to);
}
