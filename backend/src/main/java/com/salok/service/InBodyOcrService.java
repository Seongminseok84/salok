package com.salok.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class InBodyOcrService {

    @Value("${anthropic.api-key}")
    private String apiKey;

    @Value("${anthropic.model:claude-sonnet-4-6}")
    private String model;

    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate;

    public InBodyData analyze(MultipartFile file) {
        try {
            String base64 = Base64.getEncoder().encodeToString(file.getBytes());
            String mediaType = file.getContentType() != null ? file.getContentType() : "image/jpeg";

            Map<String, Object> imageSource = new LinkedHashMap<>();
            imageSource.put("type", "base64");
            imageSource.put("media_type", mediaType);
            imageSource.put("data", base64);

            Map<String, Object> imageContent = new LinkedHashMap<>();
            imageContent.put("type", "image");
            imageContent.put("source", imageSource);

            Map<String, Object> textContent = new LinkedHashMap<>();
            textContent.put("type", "text");
            textContent.put("text",
                "이 인바디 측정 결과지 이미지에서 수치를 추출해 JSON만 응답하세요 (다른 설명 없이):\n" +
                "{\"weight\": 체중(kg 소수), \"muscleMass\": 골격근량(kg 소수), \"bodyFatPct\": 체지방률(% 소수), \"bmr\": 기초대사량(kcal 정수)}\n" +
                "값을 찾을 수 없으면 null로 표시하세요.");

            Map<String, Object> message = new LinkedHashMap<>();
            message.put("role", "user");
            message.put("content", List.of(imageContent, textContent));

            Map<String, Object> requestBody = new LinkedHashMap<>();
            requestBody.put("model", model);
            requestBody.put("max_tokens", 256);
            requestBody.put("messages", List.of(message));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("x-api-key", apiKey);
            headers.set("anthropic-version", "2023-06-01");

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(
                    "https://api.anthropic.com/v1/messages", entity, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            String text = root.path("content").get(0).path("text").asText().trim();

            // JSON 블록이 마크다운 코드펜스 안에 있을 경우 제거
            if (text.contains("```")) {
                text = text.replaceAll("(?s)```[a-z]*\\s*", "").replaceAll("```", "").trim();
            }
            // { 로 시작하는 부분만 추출
            int start = text.indexOf('{');
            int end = text.lastIndexOf('}');
            if (start >= 0 && end > start) {
                text = text.substring(start, end + 1);
            }

            JsonNode data = objectMapper.readTree(text);
            return new InBodyData(
                    getDecimal(data, "weight"),
                    getDecimal(data, "muscleMass"),
                    getDecimal(data, "bodyFatPct"),
                    getDecimal(data, "bmr")
            );
        } catch (Exception e) {
            log.error("InBody OCR 분석 실패", e);
            throw new IllegalStateException("인바디 분석에 실패했습니다: " + e.getMessage());
        }
    }

    private BigDecimal getDecimal(JsonNode node, String field) {
        JsonNode val = node.get(field);
        if (val == null || val.isNull()) return null;
        try {
            return new BigDecimal(val.asText());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public record InBodyData(
            BigDecimal weight,
            BigDecimal muscleMass,
            BigDecimal bodyFatPct,
            BigDecimal bmr
    ) {}
}
