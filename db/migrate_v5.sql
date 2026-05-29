-- Gemini API 가 계산한 식단 총 칼로리 컬럼 추가
ALTER TABLE activity_logs
    ADD COLUMN total_kcal INT NULL COMMENT 'Gemini 추정 총 칼로리(kcal)' AFTER content;
