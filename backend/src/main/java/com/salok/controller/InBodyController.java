package com.salok.controller;

import com.salok.service.InBodyOcrService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/users/{userId}/inbody")
@RequiredArgsConstructor
public class InBodyController {

    private final InBodyOcrService inBodyOcrService;

    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public InBodyOcrService.InBodyData analyze(
            @PathVariable Long userId,
            @RequestParam("file") MultipartFile file) {
        return inBodyOcrService.analyze(file);
    }
}
