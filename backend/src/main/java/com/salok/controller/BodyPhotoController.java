package com.salok.controller;

import com.salok.domain.BodyPhoto.PhotoCategory;
import com.salok.dto.photo.BodyPhotoResponse;
import com.salok.service.BodyPhotoService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/body-photos")
@RequiredArgsConstructor
public class BodyPhotoController {

    private final BodyPhotoService bodyPhotoService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BodyPhotoResponse> upload(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate photoDate,
            @RequestParam(defaultValue = "BODY") PhotoCategory category,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bodyPhotoService.upload(userId, photoDate, category, file));
    }

    @GetMapping
    public List<BodyPhotoResponse> list(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "BODY") PhotoCategory category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        if (date != null) return bodyPhotoService.findByDate(userId, category, date);
        if (year != null && month != null) return bodyPhotoService.findByMonth(userId, category, year, month);
        LocalDate today = LocalDate.now();
        return bodyPhotoService.findByMonth(userId, category, today.getYear(), today.getMonthValue());
    }

    @DeleteMapping("/{photoId}")
    public ResponseEntity<Void> delete(@PathVariable Long userId, @PathVariable Long photoId) {
        bodyPhotoService.delete(userId, photoId);
        return ResponseEntity.noContent().build();
    }
}
