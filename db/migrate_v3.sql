-- 사진첩 카테고리 컬럼 추가 (기존 데이터는 BODY로 설정)
ALTER TABLE body_photos
    ADD COLUMN IF NOT EXISTS category VARCHAR(20) NOT NULL DEFAULT 'BODY';
