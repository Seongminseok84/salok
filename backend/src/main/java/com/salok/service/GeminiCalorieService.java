package com.salok.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiCalorieService {

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.model:gemini-2.5-flash}")
    private String model;

    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate;

    /** 식단 텍스트에서 섭취 칼로리(kcal)를 추정해 반환. 실패 시 null. */
    public Integer estimateKcal(String dietText) {
        String prompt = "다음 식단 내용에서 총 섭취 칼로리를 추정해서 정수 숫자만 응답하세요 (단위 표기 없이, 숫자만).\n식단: " + dietText;
        return callGemini(prompt, "dietText=" + dietText);
    }

    /** 운동 텍스트에서 소모 칼로리(kcal)를 추정해 반환. 실패 시 null. */
    public Integer estimateExerciseKcal(String exerciseText) {
        String prompt = "다음 운동 내용에서 총 소모 칼로리를 추정해서 정수 숫자만 응답하세요 (단위 표기 없이, 숫자만).\n운동: " + exerciseText;
        return callGemini(prompt, "exerciseText=" + exerciseText);
    }

    private Integer callGemini(String prompt, String logContext) {
        try {
            Map<String, Object> textPart = new LinkedHashMap<>();
            textPart.put("text", prompt);

            Map<String, Object> content = new LinkedHashMap<>();
            content.put("parts", List.of(textPart));

            Map<String, Object> requestBody = new LinkedHashMap<>();
            requestBody.put("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                    + model + ":generateContent?key=" + apiKey;

            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            String text = root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText().trim();

            String digits = text.replaceAll("[^0-9]", "");
            if (digits.isEmpty()) return null;
            return Integer.parseInt(digits);

        } catch (Exception e) {
            log.warn("칼로리 추정 실패 - {}", logContext, e);
            return null;
        }
    }
}
