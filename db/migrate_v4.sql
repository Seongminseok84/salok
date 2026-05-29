-- 사용자 신체 정보 컬럼 추가
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS height    SMALLINT     NULL COMMENT '키 (cm)',
    ADD COLUMN IF NOT EXISTS gender    CHAR(1)      NULL COMMENT '성별 M/F',
    ADD COLUMN IF NOT EXISTS age       TINYINT      NULL COMMENT '나이';
