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

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.model:gemini-2.5-flash}")
    private String model;

    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate;

    public InBodyData analyze(MultipartFile file) {
        try {
            String base64 = Base64.getEncoder().encodeToString(file.getBytes());
            String mediaType = file.getContentType() != null ? file.getContentType() : "image/jpeg";

            Map<String, Object> inlineData = new LinkedHashMap<>();
            inlineData.put("mime_type", mediaType);
            inlineData.put("data", base64);

            Map<String, Object> imagePart = new LinkedHashMap<>();
            imagePart.put("inline_data", inlineData);

            Map<String, Object> textPart = new LinkedHashMap<>();
            textPart.put("text",
                "이 인바디 측정 결과지 이미지에서 수치를 추출해 JSON만 응답하세요 (다른 설명 없이):\n" +
                "{\"weight\": 체중(kg 숫자), \"muscleMass\": 골격근량(kg 숫자), \"bodyFatPct\": 체지방량(kg 숫자), \"bmr\": 기초대사량(kcal 정수)}\n" +
                "주의: bodyFatPct 필드에는 반드시 체지방량(kg 단위)을 입력하세요. 체지방률(% 단위)이 아닙니다.\n" +
                "인바디 결과지에 체지방량(예: 15.2 kg)과 체지방률(예: 25.3 %)이 함께 표시되는 경우, kg 단위의 체지방량 값만 사용하세요.\n" +
                "값을 찾을 수 없으면 null로 표시하세요.");

            Map<String, Object> content = new LinkedHashMap<>();
            content.put("parts", List.of(imagePart, textPart));

            Map<String, Object> requestBody = new LinkedHashMap<>();
            requestBody.put("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + apiKey;
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            String text = root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText().trim();

            if (text.contains("```")) {
                text = text.replaceAll("(?s)```[a-z]*\\s*", "").replaceAll("```", "").trim();
            }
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
