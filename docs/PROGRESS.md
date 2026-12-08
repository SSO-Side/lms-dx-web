# 진행 현황

> 에이전트는 작업 시작 시 이 파일을 읽고, 모듈이 끝나면 갱신한다. 항목은 짧게 유지한다.

## 모듈 체크리스트
- [x] S0 기본 세팅
- [x] M0 반·계정·접근 범위
- [x] M3 출결 (계산 함수 → 화면)
- [x] M2 티켓·결석계
- [x] M1 커리큘럼·과제
- [x] M11 역할별 대시보드
- [x] M7 이력서·자소서 가이드 및 수합 (UI 완성형 MVP)
- [x] M5 팀 프로젝트 빌딩·가이드 (UI 완성형 MVP)
- [x] M10 마켓플레이스·쇼케이스·기업 문의 (UI 완성형 MVP)
- [x] M4 챗봇 위젯·매뉴얼 PDF 관리 (목 응답, 2026-11-24)
- [x] 챗봇 실서비스 연동 (T6: 로컬에서 실제 호출·화면 시험 완료, 스테이징 미적용)
- [ ] 면접 질문 연동 (T1·T5)

## 현재 작업
- M3·M2·M1·M11 완료 (2026-10-15), M7·M5·M10 완료 (2026-10-16), M1 후속(파일 업로드) 완료 (2026-10-17)

## 다음 할 일
- 챗봇·면접 질문 연동 (외부 서비스 규격 확정 후)
- M5 후속: 팀원 참여 신청·팀장 승인, 팀 간 이동·팀 수정/해산, 알림, 단계 승인 되돌리기
- M10 후속: 리드 이메일 알림, B2B 아웃바운드 패키징(학원 협의 후), 리드 읽음 표시, 레이트 리밋 DB/공유 저장소화, 검색 노출(SEO) 결정, 공개 이미지 재인코딩
- M7 서류 정책 변경 후속: 이력서 양식 7항목 학원 확정 [TBD], 면접 질문 생성(외부 서비스 규격 후), 서류 삭제
- 챗봇 후속: 실서비스 연동(외부 규격 확정 후 USE_AI_MOCK=false, 문서 인제스트·삭제 API 연동), 질의 로그 보관 기간·일일 호출 한도 결정
- M7 후속: 서류 파일 열람 접근 로그, 업로드 PDF 악성 내용 검사, 서류 삭제, 강사-수강생 배정 개념(도입 시 resume:review 범위 축소)

## 결정 사항 (한 줄씩)
- 2026-12-08: 챗봇 과정 카드 — 챗봇이 `personalTopic: "course"`를 보내면 LMS가 경로 반의 과정명·기간·강의실·요일별 수업 시간·남은 훈련일·다가오는 휴강일(최대 3개)을 "내 과정" 카드로 표시하고 답 글은 "아래 카드에서 확인해 주세요"로 바꿈(문서 날짜가 다른 반 것일 수 있어서, 역할 무관, DB 변경 없음). 출결 카드처럼 PRD M4 밖이라 배포는 이종섭 결정 대기(챗봇 AI_SYNC)
- 2026-12-03: 챗봇 출결 카드 — 챗봇이 `personalTopic: "attendance"`를 보내면 LMS가 수강생 본인 출결을 계산해 답 아래에 "내 출결" 카드(현재 단위기간 + 과정 전체 횟수)를 표시(숫자는 챗봇에 안 보냄, DB 변경 없음). PRD M4에 없는 기능이라 로컬 구현만 했고 배포는 이종섭 결정 대기(챗봇 AI_SYNC #9)
- 2026-12-01: 학원 문서 목록에 '챗봇이 읽지 못한 쪽' 경고 — 챗봇 문서 API의 `unreadPages`(그림·스캔 쪽)를 `ChatbotDocument.unreadPages`('2,6,9,11-15')에 저장하고 READY 문서 아래 "FAQ(MD·TXT)로 보완" 안내를 표시(관리자만, 수강생 화면 변화 없음). 마이그레이션 `20261201024120_m4_chatbot_doc_unread_pages` 개발 DB 적용. 기존 등록 문서는 다시 올려야 표시됨. lint·tsc 통과, 챗봇 API로 실제 PDF 확인(2,6,9,11~15쪽), 화면 확인은 미실시
- 2026-11-30: 챗봇 학원 문서는 PDF와 MD·TXT(UTF-8, 10MB)를 받음 — 학원이 만든 보충 FAQ를 올리기 위함(PRD 원문은 PDF만, 2026-11-24 'PDF만' 결정을 대체). 검사는 `checkChatDoc`(PDF 시그니처, 글자 파일은 UTF-8·NUL 없음), 열람은 저장 키 확장자로 MIME 결정(md·txt는 내려받기). DB 변경 없음. 챗봇 쪽은 폴더 문서 기본 학원 번호를 0으로 바꿔 LMS 학원 문서와 섞이지 않게 함. lint·tsc 통과, 실제 업로드·화면 확인은 미실시
- 2026-11-26: 매니저·학원 관리자 병합 — 학원은 슈퍼어드민(ACADEMY_ADMIN) 1명 + 서브 관리자(MANAGER) 여러 명. 서브 관리자는 배정과 무관하게 학원 전체 반, 동작 권한은 슈퍼어드민과 같음(account:manage 포함: 반 개설·반 설정·수강생/강사 계정). 슈퍼어드민 전용은 서브 계정 발급·재설정·비활성화(`/app/academy/sub-accounts`, canManageSubAccountsPure)와 학원 문서. 반 CSV로는 MANAGER 발급 불가. 관리자 첫 화면은 학원 전체 대시보드(`/app/academy`: 요약 숫자·전체 대기 티켓·위험 학생·반별 현황), `/app/overview`는 강사만. CohortStaff 배정은 주담당(티켓 자동 배정)용으로만 유지. DB 변경 없음, 학원당 슈퍼어드민 1명은 발급 화면이 없어(시드만) 코드로 강제하지 않음. lint·tsc·vitest(290) 통과, 로그인 화면 확인은 미실시
- 2026-11-26: 챗봇 문서는 학원 공통만 사용 — 반 `챗봇 매뉴얼` 화면·반 문서 등록·파일 경로·`chatDoc:manage` 권한 삭제(매니저는 문서 관리 안 함). DB의 `ChatbotDocument.cohortId` 컬럼은 남기고 항상 null, 개발 DB의 반 문서는 0건. 같은 날의 앞선 '반 문서 유지' 결정을 대체. lint·tsc·vitest 통과, 화면 확인은 미실시
- 2026-11-26: 챗봇 학원 공통 문서는 학원 관리 > 학원 문서에서 관리(반 화면은 반 문서만 등록·삭제, 학원 문서는 읽기 전용). 반별 문서는 유지, 등록 폼의 적용 범위 선택 삭제, DB 변경 없음. 학원에 속하지 않은 슈퍼어드민(ADMIN)은 학원 문서를 관리할 수 없음. lint·tsc·vitest 통과, 화면 확인은 미실시
- 2026-11-26: 교직원 계정 비활성화 시 맡은 모든 반의 주담당 해제 + 미완료 티켓 인계(담당 배정은 유지), 티켓 담당자·인계 대상은 활성 주담당만
- 2026-11-26: 매니저 구조·UI — 계정 관리에 담당 교직원 배정·해제·주담당(스키마 변경 없음). 해제 시 미완료 티켓은 남은 주담당에게(주담당 본인을 해제하면 비움, 자동 승격 없음). 반 전환은 같은 메뉴 유지+담당 반 요약 링크, 매니저·학원 관리자 메뉴 `명부` → `반 관리`(명부·챗봇 매뉴얼·반 설정 상단 전환). lint·tsc·vitest 통과, 화면 확인은 미실시
- 2026-11-26: T6 챗봇 문서 연동 — 서비스가 받아 준 문서만 LMS에 저장(실패 시 파일 삭제, 대기 60초), 삭제는 서비스 먼저(404는 성공, 그 밖의 실패는 LMS 행 유지), 제목 100자, 목 모드에서 등록한 문서는 "챗봇 미반영"으로 표시. 마이그레이션 `20261126150000_m4_chatbot_service_link` 개발 DB 적용. lint·tsc·vitest 통과, 실제 서비스 호출·화면 확인은 미실시
- 2026-11-24: M4 챗봇 — 위젯은 반 레이아웃 전체(전 역할), 매뉴얼은 PDF만(10MB)·반/학원 공통·대상(전체/수강생/교직원). 반 문서는 매니저 이상, 학원 공통 문서는 학원 관리자만 등록·삭제(권한표보다 보수적). 실서비스 호출은 질의응답만 구현, 인제스트 연동은 보류
- 2026-10-15: 스택 고정 — Next 15, Prisma 6, npm, vitest, bcryptjs, 서버 저장형 세션
- 2026-10-15: 학원 협의 전에는 가상 데이터만 사용
- 2026-10-15: S0 스캐폴드, Prisma 6 마이그레이션(init) 및 가상 데이터 시드 완료
- 2026-10-15: M0 구현 완료 — 테마 토큰, StatusBadge/Widget/DataTable, 서버 세션/쿠키, 권한 매트릭스 및 반 격리 검증, 역할별 레이아웃, 슈퍼어드민 반 개설 및 CSV 계정 일괄 발급

- 2026-10-15: M0 화면 재작성 — clsx·tailwind-merge 도입, theme.md 토큰으로 globals.css·UI 컴포넌트·AppShell 재구성. 반 개설 마법사는 기본정보·일정·확인 3단계(단위기간·담당자 배정은 M3에서 서버와 함께)
- 2026-10-15: M3 출결 — compute.ts(표 17행 테스트), 훈련일·단위기간 생성(반 개설 시 1개월 단위), 오늘 출결·명부 카운터·초기 이관·변경 이력, 수강생·강사 화면
- 2026-10-15: M2 티켓 — 전이표 단일 기준(불허 조합 자동 생성 테스트), 결석계 단계형 접수·증빙(로컬 storage, 권한 확인 후 서버 전달), 승인 시 공결 이벤트 자동 연결
- 2026-10-15: M1 커리큘럼 — 주차·수업·자료(링크)·과제·제출(링크만), 제출 현황 드로어
- 2026-10-15: M11 대시보드 — 역할별 홈 위젯(src/components/widgets), 위젯 단위 오류 격리, overview·학원 홈 반별 요약
- 2026-10-15: 명부·반 설정은 권한표에 별도 키가 없어 attendance:write(조회)·account:manage(수정) 역할 범위를 재사용
- 2026-10-15: 서버 액션 업로드 한도 32MB(next.config) — 결석계 증빙 파일당 10MB·최대 3개
- 2026-10-15: 계정 재설정·비활성화는 대상이 같은 학원의 이 반 재적 수강생(ENROLLED)·배정 교직원일 때만 허용(관리자 계정 제외, canManageCohortAccountPure), 일괄 발급 시 중복 loginId 행은 건너뛴 목록으로 화면에 표시
- 2026-10-16: 출결 티켓 방향 변경 — 수강생은 병결·휴가만 하루 단위로 신청(증빙 필수, 기타 사유 폐지), 지각·조퇴·결석은 매니저 체크, 입원 등은 매니저 기간 일괄 공결 처리

- 2026-10-16: M7 서류 — Document·DocumentVersion·DocumentReviewNote(반 종속, 마이그레이션 m7_documents), 전이표 단일 기준 src/lib/documents/transitions.ts(첨삭 요청·완성·수정 요청, 새 버전은 DRAFT로)
- 2026-10-16: M7 권한 — 강사 "배정된 수강생" 개념이 없어 "같은 반 수강생"으로 단순화, 파일 열람·코멘트·상태 변경용 resume:review(강사·ADMIN) 추가, 매니저·슈퍼어드민은 resume:readOthers로 상태만
- 2026-10-16: M7 파일 — PDF만(확장자·MIME·%PDF- 시그니처, 10MB), 업로드마다 AI 활용 동의 필수(DocumentVersion.aiConsentAt), 열람은 /api/c/[cohortId]/documents/versions/[id] 서버 전달만
- 2026-10-16: 진행 단계(위젯·현황) = 수강생 서류 중 가장 덜 진행된 상태, 서류 없으면 미등록
- 2026-10-16: 메뉴 — 수강생 하단 탭 4개 + 더보기(내 서류), 매니저·슈퍼어드민 메뉴의 반 설정은 명부 화면 우상단 버튼으로 이동
- 2026-10-16: 시드 서류는 PDF를 만들지 않고 STORAGE_DIR/seed/sample-resume.pdf 경로 하나를 공유(파일은 사람이 배치), 기존 DB에는 서류만 보충

- 2026-10-16: M5 팀 — Team·TeamMember·TeamProject·ProjectMilestone·ProjectFeedback·ProjectLog(모두 cohortId, 마이그레이션 m5_team_project), TeamMember @@unique(cohortId,userId)로 한 반 한 팀
- 2026-10-16: M5 단계 가이드는 코드 상수(lib/team/guide.ts), 목표일 = 반 기간 25/60/85%·종료일, 지연 = 현재 단계 < 오늘 목표 단계. 완료 체크리스트는 ProjectMilestone.stage=0
- 2026-10-16: M5 권한 — team:manage(강사·ADMIN: 팀 생성·피드백·단계 승인·체크), team:write(수강생 본인 팀), 열람은 team:feedback. 팀 생성 시 시작 단계 이전 체크포인트는 현황 등록으로 완료 처리
- 2026-10-16: 메뉴 — 강사·매니저는 "서류·프로젝트" 한 메뉴로 /resume·/team을 묶고 상단 전환(5개 유지), 수강생은 더보기에 팀 프로젝트

- 2026-10-16: M10 쇼케이스 — Showcase·ShowcaseConsent·InboundLead(마이그레이션 m10_showcase), 지정 외 컬럼은 반려 사유 Showcase.reviewNote 하나. 전이표 단일 기준 src/lib/showcase/transitions.ts
- 2026-10-16: M10 공개 절차 — 공개 신청·다시 편집 때 동의·검토 초기화, 공개 승인은 전원 동의 + 강사 검토 필수, 공개 중 동의 철회 시 자동 비공개, 편집은 초안일 때만
- 2026-10-16: M10 공개 영역 — PUBLISHED + 공개 DTO(동의 팀원 이름·역할만, 사용자 ID·연락처·반 ID 없음), 과정명은 카드에 노출, 기본 noindex(MARKET_INDEXABLE=true로 해제), 슬러그 난수 12자
- 2026-10-16: M10 리드 — 로그인 없는 서버 액션, zod 길이 제한 + 허니팟(website) + IP당 1시간 5건(기존 메모리 레이트 리밋에 횟수·기간 옵션 추가), cohortId는 쇼케이스에서 꺼냄, 메일 없음(문의 화면·홈 위젯), "신규" = 최근 7일
- 2026-10-16: M10 메뉴 — 기업 문의는 "서류·프로젝트" 상단 전환의 세 번째 화면(lead:read 역할만)으로 두어 메뉴 5개 유지
- 2026-10-20: src/app의 직접 DB 호출(17개 파일)을 src/server 조회 함수로 이동 — shell-queries(반 레이아웃·진입 반), academy-queries, cohort-queries 신설, 파일 전달 조회는 각 모듈 queries에 추가. src/app에서 db import는 api/health(DB 연결 확인용)만 남김
- 2026-11-24: PC 화면 추가 정리 — 모바일용 좁은 중앙 정렬 화면(수강생 출결·티켓·서류·팀)을 PC에서 왼쪽 정렬·최대 896px로, 버튼·선택 상자에 손가락 커서(Tailwind v4 기본은 화살표)
- 2026-11-24: Pretendard 가변 폰트를 src/app/fonts에 직접 호스팅(next/font/local, 패키지 추가 없음, OFL 라이선스 동봉, 원본 2MB). PC(≥1024px)는 text-xs 13px·페이지 제목 24px·위젯 제목/여백 통일, 한글 keep-all·자간 -0.01em. 
- 2026-11-24: 폰트를 한글 서브셋으로 축소(2.06MB → 361KB, KS X 1001 2,350자·굵기 400~700, 없는 글자는 맑은 고딕 등으로 대체), 재생성 방법은 src/app/fonts/README.md
- 2026-10-30: 섀도 DB 쓰지 않음 — `migrate dev` 대신 `npm run db:diff -- -o <마이그레이션 폴더>/migration.sql` → `npm run db:migrate`(migrate deploy). schema의 shadowDatabaseUrl 제거
- 2026-10-30: 스테이징 배포 — Dockerfile(runner·tools 단계 분리, node:22-slim, uid 1000), deploy/ compose는 서버의 기존 MariaDB 컨테이너를 외부 네트워크(DB_NETWORK)로 사용, 파일은 호스트 경로 바인드. 절차는 user-tasks 3-0
- 2026-10-30: 배포 전 전체 검수 — 보안 헤더(nosniff·X-Frame-Options DENY·Referrer-Policy, X-Powered-By 끔, HSTS는 Nginx), shadcn CLI는 devDependencies로. npm audit 잔여(next 16·prisma 7 필요)는 스택 고정으로 보류
- 2026-10-17: 사람이 하는 일(환경 준비·화면 확인·배포·학원 협의)을 docs/user-tasks.md로 분리
- 2026-10-17: M1 파일 — 저장소를 드라이버 구조로 분리(src/lib/storage: types·local·validators·serve, STORAGE_DRIVER=local), 공통 전달 fileResponse에 Nginx X-Accel-Redirect 선택 지원(STORAGE_ACCEL_PREFIX), 기존 파일 라우트 4개도 통일
- 2026-10-17: M1 파일 — Material·Submission에 filePath·fileName·fileMime·fileSize(마이그레이션 m1_files, Material.url nullable), 허용 형식 PDF·오피스·한글·이미지·ZIP·텍스트 20MB(시그니처 검사), 다시 제출 시 새 파일만 교체·이전 파일 삭제, 제출 파일 열람은 본인·같은 반 교직원(canViewSubmissionFilePure)
- 2026-10-16: M10 이미지 — png·jpg·webp 시그니처 검사 5MB, 공개 라우트는 PUBLISHED만, 응답에 nosniff·CSP default-src 'none'. 시드 이미지는 시드 코드가 단색 PNG를 직접 생성
- 2026-11-24: M7 서류 정책 변경 — 이력서·자소서 반당 유형별 1개(DB 유니크), PDF 업로드·포트폴리오 폐지, 이력서 7항목·자소서 단일 칸 4,000자 입력 양식(Document.content JSON), 첨삭 흐름 유지, 면접 화면(/interview)+getInterviewDocuments 신설. 마이그레이션 20261124120000_m7_document_form
## 막힘·확인 필요 (사람이 처리)
> 절차·명령은 `docs/user-tasks.md`에 모아 두었다. 여기는 남은 항목만 한 줄씩.
- 로그인 후 화면을 브라우저·모바일에서 눈으로 확인 (에이전트는 임시 세션으로 주요 흐름만 확인)
- 학원 확인 필요 [TBD]: 지각·조퇴 합산 여부, 병결·휴가 제한값, 등급 임계값, 외출 계산 — 지금은 기본값
- 운영 서버의 STORAGE_DIR(증빙 저장 경로) 지정과 백업
- [TBD] 팀 프로젝트 마일스톤의 학원 공식 권장 여부, 반 시작·종료일 확정(지연 판정 기준)
- M10 운영 배포 전: Nginx가 X-Forwarded-For를 실제 클라이언트 IP로 덮어쓰게 설정(리드 요청 제한 위조 방지), 검색 노출 원할 때만 MARKET_INDEXABLE=true
- M1 파일 업로드·다운로드를 로그인 후 브라우저에서 확인 (에이전트는 비로그인 403과 검증 함수만 확인)
- M7 시드 확인용: STORAGE_DIR(기본 .storage)/seed/sample-resume.pdf 에 가상 PDF 1개 배치 후 서류 시드 실행
- (완료 2026-11-24) M7 마이그레이션 적용·기존 서류 초기화·서류 시드 재실행 끝남(터널 DB lms_kdt). 스테이징 서버에는 새 코드 배포 필요
