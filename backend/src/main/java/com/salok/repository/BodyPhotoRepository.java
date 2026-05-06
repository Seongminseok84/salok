package com.salok.repository;

import com.salok.domain.BodyPhoto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface BodyPhotoRepository extends JpaRepository<BodyPhoto, Long> {
    List<BodyPhoto> findByUserUserIdAndPhotoDateOrderByCreatedAtDesc(Long userId, LocalDate date);
    List<BodyPhoto> findByUserUserIdAndPhotoDateBetweenOrderByPhotoDateDescCreatedAtDesc(Long userId, LocalDate from, LocalDate to);
}
