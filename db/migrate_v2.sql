-- V2 Migration: InBody OCR + Body Photo features
-- Run on: mysql -h 58.180.24.40 -P 3306 -u sal_admin -prsn601 salok < migrate_v2.sql

ALTER TABLE daily_logs ADD COLUMN IF NOT EXISTS bmr DECIMAL(7,2) NULL COMMENT '기초대사량(kcal)';

CREATE TABLE IF NOT EXISTS body_photos (
  photo_id BIGINT NOT NULL AUTO_INCREMENT,
  user_id  BIGINT NOT NULL,
  photo_date DATE NOT NULL,
  image_url  VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (photo_id),
  INDEX idx_body_photo_user_date (user_id, photo_date)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
