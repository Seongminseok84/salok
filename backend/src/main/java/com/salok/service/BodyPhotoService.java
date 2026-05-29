package com.salok.service;

import com.salok.domain.BodyPhoto;
import com.salok.domain.BodyPhoto.PhotoCategory;
import com.salok.domain.User;
import com.salok.dto.photo.BodyPhotoResponse;
import com.salok.repository.BodyPhotoRepository;
import com.salok.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BodyPhotoService {

    @Value("${file.upload-dir}")
    private String uploadDir;

    private final BodyPhotoRepository bodyPhotoRepository;
    private final UserRepository userRepository;

    @Transactional
    public BodyPhotoResponse upload(Long userId, LocalDate photoDate, PhotoCategory category, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("사용자를 찾을 수 없습니다: " + userId));

        String ext = getExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID() + ext;
        String categoryDir = category.name().toLowerCase();
        Path dir = Paths.get(uploadDir, "photos", categoryDir, String.valueOf(userId));
        try {
            Files.createDirectories(dir);
            Files.copy(file.getInputStream(), dir.resolve(filename));
        } catch (IOException e) {
            throw new IllegalStateException("파일 저장에 실패했습니다.");
        }

        String imageUrl = "/uploads/photos/" + categoryDir + "/" + userId + "/" + filename;
        BodyPhoto photo = BodyPhoto.builder()
                .user(user)
                .photoDate(photoDate)
                .category(category)
                .imageUrl(imageUrl)
                .build();
        bodyPhotoRepository.save(photo);
        return new BodyPhotoResponse(photo);
    }

    public List<BodyPhotoResponse> findByDate(Long userId, PhotoCategory category, LocalDate date) {
        return bodyPhotoRepository
                .findByUserUserIdAndCategoryAndPhotoDateOrderByCreatedAtDesc(userId, category, date)
                .stream().map(BodyPhotoResponse::new).toList();
    }

    public List<BodyPhotoResponse> findByMonth(Long userId, PhotoCategory category, int year, int month) {
        LocalDate from = LocalDate.of(year, month, 1);
        LocalDate to = from.withDayOfMonth(from.lengthOfMonth());
        return bodyPhotoRepository
                .findByUserUserIdAndCategoryAndPhotoDateBetweenOrderByPhotoDateDescCreatedAtDesc(userId, category, from, to)
                .stream().map(BodyPhotoResponse::new).toList();
    }

    @Transactional
    public void delete(Long userId, Long photoId) {
        BodyPhoto photo = bodyPhotoRepository.findById(photoId)
                .orElseThrow(() -> new NoSuchElementException("사진을 찾을 수 없습니다."));
        if (!photo.getUser().getUserId().equals(userId)) {
            throw new IllegalArgumentException("삭제 권한이 없습니다.");
        }
        Path filePath = Paths.get(uploadDir + photo.getImageUrl().replace("/uploads", ""));
        try { Files.deleteIfExists(filePath); } catch (IOException ignored) {}
        bodyPhotoRepository.delete(photo);
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        return filename.substring(filename.lastIndexOf(".")).toLowerCase();
    }
}
