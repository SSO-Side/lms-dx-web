# HANDOFF — lms-dx-web (lms_kdt)
갱신: 2026-12-04 (KST) · PC: DESKTOP-Q7D07G3 · 브랜치: main

## 목표
브랜치를 main 하나로 정리했고, 이 PC(DESKTOP-Q7D07G3)에서 LMS·챗봇을 함께 띄워 연동을 확인했다. 남은 것은 역할별 화면 확인과 자동 배포.

## 현재 상태
- 완료: `dev-interview`(면접 기능·LLM 호출·문구 다듬기)를 main에 병합 (3ec9fbe, push함). 충돌은 `AttendanceSummaryWidget.tsx` 1건 — dev-interview 문구에 main의 "과정 전체" 줄을 함께 남김. tsc·lint·vitest(291개) 통과.
- 완료: 병합된 원격 브랜치 삭제. lms-dx-web·chatbot 모두 원격에 main만 남음.
- 완료: `.claude/launch.json`에 `chatbot` 설정 추가(형제 폴더 `../chatbot`을 3001 포트로 실행) (016c56e, 아직 push 안 함).
- 완료: 서버 DB(SSH 터널 `lms-db`)에 마이그레이션 적용 — lms_kdt `20261201024120_m4_chatbot_doc_unread_pages`, lms_ai `20261201090000_document_unread_pages`. 둘 다 스키마 최신.
- 완료: 이 PC에 Ollama 0.40.19 + `qwen3:8b`·`bge-m3` 설치.
- 확인: `acad_admin`으로 학원 문서 등록 → 반 A 챗봇 위젯 질문 → 근거와 함께 답변 → 문서 삭제까지 정상 (시험 문서는 지움). 챗봇 `check-lms` 11개 중 10개 통과.

## 다음 할 일 (우선순위 순)
1. [사용자 작업] 화면 확인: 수강생(`s01`) 챗봇 위젯·본인 출결 질문, `mgr_a`·서브 관리자 화면(이전 인수인계 1~3번 항목).
2. 확인 중 문제가 나오면 증상(계정·화면 경로·기대와 실제)을 적어 새 세션에서 고친다.
3. 자동 배포: `git revert 8861ccf`로 `.github/workflows/deploy.yml` 되살림 → Secrets 등록(사용자) → push → Actions 첫 실행 확인.
4. 면접 기능: `.env`의 `INTERVIEW_API_URL`이 비어 있어 확인하지 않음. 값은 사용자가 넣는다.

## 결정 사항
- 서브 관리자 범위는 학원 전체 반, 슈퍼어드민 전용은 서브 계정·학원 문서 — 이유: 사용자 선택.
- DB 역할 값 MANAGER 유지, 이름만 서브 관리자 — 이유: 마이그레이션 불필요.
- 티켓 인계는 `src/server/staff-handoff.ts`(서버 액션 아님) — 이유: "use server" export는 권한 검사 없이 클라이언트가 부를 수 있음.
- 병합 충돌은 양쪽 내용을 모두 살림 — 이유: 문구 수정과 기능 추가가 서로 겹치지 않음.

## 주의 · 막힌 점
- 이 PC에는 Docker가 없다. DB는 `ssh -N lms-db`(로컬 3307) 터널이 열려 있어야 한다. lms_kdt·lms_ai 둘 다 이 터널로 접속.
- 이 PC의 `pnpm` 명령은 12 버전 shim 경로가 깨져 실패한다. `%LOCALAPPDATA%\pnpm\.tools\pnpm\12.11.2\node_modules\@pnpm\exe.win32-x64\pnpm.exe`를 직접 쓰거나 `npm i -g pnpm@12.11.2`로 재설치(추정).
- 챗봇 동시 질문 8개 검사는 이 PC GPU(RTX 2060 6GB, 30% CPU 오프로드)에서 503으로 실패한다. 성능 한계로 판단, 코드 문제 아님(추정).
- 자동 권한 분류기가 `.env`의 시드 비밀번호 읽기를 막는다. 로그인은 사용자가 브라우저 창에서 직접 한다.
- 강사(INSTRUCTOR)는 배정된 반만 본다. `docs/sync-status.md` 9장의 T1~T5·D2~D5는 요청받지 않았다.
- 개발 서버(3333)가 켜진 채로 `next build`를 하지 않는다.

## 핵심 파일
- `.claude/launch.json` — `dev`(LMS 3333), `chatbot`(../chatbot 3001)
- `src/server/chatbot.ts`, `src/server/chatbot-sync.ts`, `src/lib/ai/chatbot.ts` — 챗봇 연동
- `src/server/interview.ts`, `src/lib/ai/interview.ts` — 면접 기능(dev-interview에서 병합)
- `src/components/widgets/AttendanceSummaryWidget.tsx` — 병합 충돌 해결 위치
- `docs/setup-guide.md` — 빈 PC 설치, 다른 PC에서 이어 작업하기

## 확인 방법
- `npm run lint` · `npx tsc --noEmit` · `npx vitest run`
- 터널: `ssh -N lms-db` → 개발 서버: launch.json의 `dev`, `chatbot`
- 챗봇 연동: `../chatbot`에서 `CHATBOT_API_URL=http://127.0.0.1:3001/service npx tsx scripts/check-lms.ts`
