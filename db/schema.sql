-- salok (살쪄도 괜찮아) Database Schema
-- MySQL 8.0+

CREATE DATABASE IF NOT EXISTS salok
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE salok;

CREATE TABLE users (
    user_id   BIGINT       NOT NULL AUTO_INCREMENT,
    email     VARCHAR(191) NOT NULL,  -- MyISAM utf8mb4 인덱스 1000바이트 제한
    nickname  VARCHAR(50)  NOT NULL,
    password  VARCHAR(255) NOT NULL,
    created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id),
    UNIQUE KEY uq_users_email (email)
);

CREATE TABLE user_goals (
    goal_id       BIGINT        NOT NULL AUTO_INCREMENT,
    user_id       BIGINT        NOT NULL,
    goal_type     ENUM('LOSS', 'GAIN', 'MUSCLE', 'FAT_LOSS') NOT NULL,
    start_date    DATE          NOT NULL,
    end_date      DATE          NOT NULL,
    start_weight  DECIMAL(5,2)  NULL COMMENT '시작 체중(kg)',
    target_weight DECIMAL(5,2)  NULL COMMENT '목표 체중 또는 목표 골격근량(kg)',
    status        ENUM('IN_PROGRESS', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'IN_PROGRESS',
    created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (goal_id),
    CONSTRAINT fk_goals_user FOREIGN KEY (user_id) REFERENCES users (user_id)
);

-- log_date 는 사용자 1명 기준 하루 1건만 허용
CREATE TABLE daily_logs (
    log_id        BIGINT       NOT NULL AUTO_INCREMENT,
    user_id       BIGINT       NOT NULL,
    log_date      DATE         NOT NULL,
    current_weight DECIMAL(5,2) NULL COMMENT '체중(kg)',
    muscle_mass   DECIMAL(5,2) NULL COMMENT '골격근량(kg)',
    body_fat_pct  DECIMAL(4,1) NULL COMMENT '체지방률(%)',
    memo          TEXT         NULL,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (log_id),
    UNIQUE KEY uq_daily_log_user_date (user_id, log_date),
    CONSTRAINT fk_daily_user FOREIGN KEY (user_id) REFERENCES users (user_id)
);

-- content 컬럼: JSON 타입으로 운동 세트 정보나 식단 내용을 유연하게 저장
-- 식단 예시: {"items": [{"name": "닭가슴살", "kcal": 165}], "total_kcal": 165}
-- 운동 예시: {"sets": [{"exercise": "벤치프레스", "reps": 10, "weight": 80}]}
CREATE TABLE activity_logs (
    activity_id  BIGINT        NOT NULL AUTO_INCREMENT,
    user_id      BIGINT        NOT NULL,
    log_date     DATE          NOT NULL,
    category     ENUM('DIET', 'EXERCISE') NOT NULL,
    sub_category VARCHAR(50)   NULL COMMENT '아침/점심/저녁/간식, 유산소/웨이트 등',
    content      JSON          NULL,
    total_kcal   INT           NULL COMMENT 'Gemini 추정 총 칼로리(kcal)',
    image_url    VARCHAR(255)  NULL,
    created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (activity_id),
    CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users (user_id),
    INDEX idx_activity_user_date (user_id, log_date)
);
