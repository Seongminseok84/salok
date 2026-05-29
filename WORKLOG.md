# salok 작업 로그

살쪄도 괜찮아 — 다이어트/체격 관리 공유 일지 서비스

- **Frontend**: Next.js 16.2.4 / React 19.2.4 (App Router) — `D:/salok/frontend`
- **Backend**: Spring Boot / JPA / MySQL 5.7 — `D:/salok/backend`
- **DB**: `58.180.24.40:3306`

---

## 2026-05-07

### 갤러리 로그인 리다이렉트 버그 수정
- `gallery/page.tsx`: `getUser()`를 컴포넌트 최상단에서 호출하도록 수정 (다른 페이지와 동일한 패턴)

### LAN(사내망) 접속 지원 `http://192.168.1.68:3000`
- `frontend/.env.local`: `NEXT_PUBLIC_API_URL=http://192.168.1.68:8080`
- `next.config.ts`: `allowedDevOrigins: ['192.168.1.68']` 추가
- `SecurityConfig.java`: CORS에 `192.168.1.68:3000` 허용
- `application.yml`: `cors.allowed-origins` 환경변수화
- `app/layout.tsx`: Geist 폰트 제거 (LAN에서 403 발생) → Tailwind `font-sans` 사용

### DateNav 공통 컴포넌트 추가
- `app/_components/DateNav.tsx` 신규 생성
- `input type="date"` + `showPicker()` + `sr-only` 패턴으로 네이티브 날짜 선택기
- 홈(dashboard), 체중(log), 기록(activity), 사진첩(gallery) 페이지에 날짜 선택 기능 추가

### 타임존 버그 수정 (한국 날짜 오인식)
- `lib/date.ts` 신규 생성: `localToday()` 함수 — `toISOString()` UTC 기준 대신 로컬 날짜 사용
- `DateNav.tsx`의 `shift()` 함수도 로컬 날짜 포맷으로 수정

### UI 레이블 변경
- "체지방률" → "체지방량" (UI 레이블·단위만 변경, DB 컬럼명 `bodyFatPct` 유지)

### 목표 진행률 — 최근 기록 기준 계산
- `DailyLogRepository.java`: `findTopBy...IsNotNullOrderByLogDateDesc` 쿼리 2개 추가
- `DailyLogService.java`: `getLatestRelevantValue()` 추가 (MUSCLE이면 골격근량, 나머지는 체중)
- `DailyLogController.java`: `GET /daily-logs/latest-value?goalType=X` 엔드포인트 추가
- `dashboard/page.tsx`: 최근 측정값 기반 진행률 계산, LOSS/GAIN/MUSCLE별 방향 구분

### 사진첩 다중 카테고리 (눈바디/식단/운동)
- **DB 마이그레이션** `db/migrate_v3.sql`: `ALTER TABLE body_photos ADD COLUMN category VARCHAR(20) NOT NULL DEFAULT 'BODY'`
- `BodyPhoto.java`: `PhotoCategory` enum (BODY/DIET/EXERCISE) 및 `category` 필드 추가
- `BodyPhotoRepository.java`: 카테고리 포함 쿼리로 교체
- `BodyPhotoResponse.java`: `category` 필드 추가
- `BodyPhotoService.java`: 모든 메서드에 `category` 파라미터 추가, 저장 경로 `/uploads/photos/{category}/{userId}/`
- `BodyPhotoController.java`: 업로드·조회 API에 `category` 파라미터 추가 (기본값 `BODY`)
- `gallery/page.tsx`: 눈바디/식단/운동 탭 UI, 카테고리별 조회·업로드

---

## 2026-05-07 (이어서)

### 차트 페이지 신규 추가
- `recharts` 라이브러리 설치
- `app/charts/page.tsx` 신규 생성
  - 지표 탭: 체중 / 골격근량 / 체지방량
  - 기간 단축 선택: 1주 / 1개월 / 3개월
  - 시작일 직접 지정 가능 (날짜 선택기), 종료일은 항상 오늘 고정
  - LineChart + 평균 기준선 + 툴팁
  - 요약 통계: 최저 / 최고 / 평균 / 변화량
  - 기록이 없는 날짜는 X축에서 제외
- `BottomNav.tsx`: 📊 차트 메뉴 추가 (총 6개)

### 목표 수정 기능 추가
- `UserGoal.java`: `update()` 메서드 추가
- `UserGoalService.java`: `update()` 메서드 추가
- `UserGoalController.java`: `PUT /goals/{goalId}` 엔드포인트 추가
- `goals/page.tsx`: 진행 중인 목표 카드에 수정 버튼 추가, 현재 값이 채워진 수정 폼 표시

---

## 2026-05-08

### InBody OCR 체지방 구분 개선
- `InBodyOcrService.java`: Gemini 프롬프트 수정
  - `체지방률(%)` → `체지방량(kg)` 으로 명시
  - 체지방량과 체지방률을 혼동하지 않도록 경고 문구 및 예시 추가

### 목표 최대 3개 동시 진행 지원
- `UserGoalRepository.java`: `findByUserUserIdAndStatus()` 추가
- `UserGoalService.java`: 3개 초과 시 예외 처리, `findAllActive()` → `List` 반환
- `UserGoalController.java`: `GET /goals/active` → `List<UserGoalResponse>` 반환
- `goals/page.tsx`: 활성 목표 최대 3개 카드 표시, 각각 독립 수정/완료/포기, `n/3` 카운터
- `dashboard/page.tsx`: 모든 활성 목표의 진행률을 각각 카드로 표시, `Promise.all` 병렬 조회

---

## 2026-05-11

### 차트 — 기록 없는 날짜 X축 제외
- `charts/page.tsx`: `chartData` 로직 변경 — 해당 지표에 값이 있는 날짜만 필터링해 표시

---

---

## 2026-05-13

### 사용자 프로필 수정 기능 추가 (홈 톱니바퀴)
- **DB** `db/migrate_v4.sql`: `users` 테이블에 `height(cm)`, `gender(M/F)`, `age` 컬럼 추가
- `User.java`: height/gender/age 필드 추가, `updateProfile()` / `changePassword()` 메서드 추가
- `dto/user/UserProfileRequest.java`, `UserProfileResponse.java`, `PasswordChangeRequest.java` 신규
- `service/UserService.java`: getProfile / updateProfile / changePassword 신규
- `controller/UserController.java`: `GET/PUT /api/users/{userId}/profile`, `PUT /api/users/{userId}/password` 신규
- `app/_components/UserSettingsModal.tsx` 신규 — 프로필 탭(닉네임/성별/키/나이)·비밀번호 탭, 아이디(이메일) 수정 불가
- `dashboard/page.tsx`: 로그아웃 버튼 왼쪽에 ⚙️ 톱니바퀴 버튼 추가 → 설정 모달 열기

### 인바디 페이지 개선 (체중 → 인바디)
- `BottomNav.tsx`: "체중" → "인바디" 메뉴명 변경
- `app/log/page.tsx`:
  - 헤더 "체중 기록" → "인바디 기록"
  - 사용자 프로필(키/성별) 조회해 자동 계산에 활용
  - 자동 계산 카드 추가:
    - **BMI** = 체중 / (키/100)² + 비만도 라벨(저체중/정상/과체중/비만/고도비만)
    - **체지방률(%)** = 체지방량 / 체중 × 100
    - **인바디 점수** = 80 + (표준체지방량 - 체지방량) - (표준근육량 - 근육량)
      - 표준체중 = 키(m)² × 22, 표준체지방(남 15%/여 25%), 표준근육(남 40%/여 35%)
  - 키/성별 미등록 시 프로필 등록 안내 문구 표시
  - 인바디 측정 주의사항 접기/펼치기(`<details>`) 안내문 추가

---

## 2026-05-14

### 주간 내기 랭킹 기능 추가
**기준:** 달성률(%) = 실제 주간 변화량 ÷ 주당 목표량 × 100 / 기록 없는 주 = 0% (실패)

**Backend:**
- `DailyLogRepository`: 날짜 범위 내 마지막 기록 조회 쿼리 4개 추가 (체중/골격근량 × 이번주/이전)
- `UserGoalRepository`: `findByStatus()` 추가 (전체 사용자 활성 목표 조회)
- `dto/ranking/GoalAchievement.java`, `WeeklyRankingEntry.java` 신규
- `service/WeeklyRankingService.java` 신규 — 사용자별 목표 달성률 계산, 복수 목표 시 평균 처리
- `controller/WeeklyRankingController.java` 신규 — `GET /api/ranking/weekly?weekOffset=0`
  - weekOffset: 0=이번주, -1=지난주, ...

**Frontend:**
- `app/ranking/page.tsx` 신규
  - 주 네비게이터 (← 5월 12일(월) ~ 5월 18일(일) →), 미래 주 이동 불가
  - 1등/꼴찌 배너 카드
  - 전체 랭킹 리스트: 순위 메달, 닉네임, 목표 태그, 달성률, 성공/실패 뱃지
  - 목표별 실제 변화량·달성률 상세 표시
  - 달성률 progress bar
  - 내 카드 초록 테두리, 꼴찌 카드 빨간 테두리
- `BottomNav.tsx`: 🏆 내기 메뉴 추가 (7번째)

---

## 2026-05-14 (이어서)

### 체지방감량(FAT_LOSS) 목표 유형 추가
- `UserGoal.java`: `GoalType` enum에 `FAT_LOSS` 추가
- `DailyLogRepository.java`: `bodyFatPct` 기반 주간 내기 쿼리 3개 추가
  - `findTopByUserUserIdAndLogDateBetweenAndBodyFatPctIsNotNullOrderByLogDateDesc`
  - `findTopByUserUserIdAndLogDateBeforeAndBodyFatPctIsNotNullOrderByLogDateDesc`
  - `findTopByUserUserIdAndBodyFatPctIsNotNullOrderByLogDateDesc`
- `DailyLogService.java`: `getLatestRelevantValue()` — FAT_LOSS → `bodyFatPct`, `computeDelta()` — FAT_LOSS = LOSS 방향(감소)
- `WeeklyRankingService.java`: `getWeekValue()` / `getPrevValue()` — FAT_LOSS → `bodyFatPct`, `computeActual()` — FAT_LOSS = LOSS 방향
- `goals/page.tsx`: FAT_LOSS 옵션(🔥 체지방감량) 추가, 목표 그리드 2열로 변경, 기준/목표 필드 라벨 `체지방량` 표시
- `dashboard/page.tsx`: FAT_LOSS 라벨/색상/진행률 방향 추가
- `ranking/page.tsx`: FAT_LOSS 라벨/색상 추가

## 작업 대기 / 메모

- (없음)
