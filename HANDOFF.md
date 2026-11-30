# HANDOFF — lms-dx-web (lms_kdt)
갱신: 2026-11-30 12:30 (KST) · PC: DESKTOP-D7TTIN2 · 브랜치: main

## 목표
슈퍼어드민·서브 관리자 병합과 학원 전체 대시보드의 화면 확인을 마치고, 다음 주에 main push 자동 배포를 붙인다.

## 현재 상태
- 완료: 병합 + 전체 대시보드 (커밋 263b2e1). lint·tsc·vitest(290개) 통과. 로그인 후 화면은 아직 사람이 확인하지 않았다.
  - MANAGER = 서브 관리자: 학원 전체 반, 동작 권한은 ACADEMY_ADMIN과 같음(`account:manage` 포함).
  - 슈퍼어드민 전용: 서브 계정(`/app/academy/sub-accounts`), 학원 문서. 관리자는 로그인하면 `/app/academy`, `/app/overview`는 강사만.
- 완료: README 역할 설명을 슈퍼어드민·서브 관리자 기준으로 갱신 (654286b).
- 완료: 다른 PC 세팅 절차를 `docs/setup-guide.md` 11절에 추가 (이 인수인계 커밋).
- 보류: 자동 배포. 초안 b086c43을 8861ccf로 되돌렸다. 그 사이 한 번 실행되어 Secrets가 없어 실패했고(사용자 확인, 실패 메일), 서버는 건드리지 않은 것으로 추정.
- 90dcd8a(DB 작업 규칙을 공통 CLAUDE.md 기준으로 변경)는 사용자가 직접 커밋한 것. 이 인수인계와 함께 push했다.

## 다음 할 일 (우선순위 순)
1. [사용자 작업] 화면 확인 (병합): `acad_admin` 로그인 → 학원 홈 숫자·위젯 → `서브 계정`에서 가상 서브 관리자 발급 → 그 계정으로 로그인(비밀번호 변경) → 학원 홈으로 가는지, 배정 안 된 반 B도 열리는지, `서브 계정`·`학원 문서` 메뉴가 안 보이는지, 반 개설·반 설정 저장.
2. [사용자 작업] `mgr_a`로 같은 확인. 반 계정 관리에서 서브 관리자 행에 버튼이 없는지.
3. [사용자 작업] 이전 작업 확인: 담당 교직원 배정·주담당·비활성화 후 티켓 담당자, `학원 문서` 등록·삭제.
4. 확인 중 문제가 나오면 증상(계정·화면 경로·기대와 실제)을 적어 새 세션에서 고친다.
5. (다음 주) 자동 배포: `git revert 8861ccf`로 `.github/workflows/deploy.yml`과 user-tasks 3-0 9번을 되살림 → Secrets 6개 등록 → push → Actions 첫 실행 확인. 마이그레이션 자동 적용은 사용자가 정함.

## 사용자 작업 체크리스트 [사용자 작업]
- [ ] 위 1~3 화면 확인
- [ ] 형제 저장소 `../chatbot`: 로컬 1개 앞섬·원격 16개 뒤처짐 → pull 후 push
- [ ] 스테이징 반영 전: 반 번호가 있는 챗봇 문서 확인 후 T6 마이그레이션(`20261126150000_m4_chatbot_service_link`) 적용
- [ ] (다음 주) 자동 배포 Secrets 등록, 실패한 Actions 실행 기록은 원하면 삭제

## 결정 사항
- 서브 관리자 범위는 학원 전체 반 — 이유: 사용자 선택. `CohortStaff`의 매니저 배정은 주담당(티켓 자동 배정)에만 씀.
- 슈퍼어드민 전용은 서브 계정 관리·학원 문서만 — 이유: 사용자 선택.
- DB 역할 값 MANAGER 유지, 이름만 서브 관리자 — 이유: 마이그레이션 불필요.
- 학원당 슈퍼어드민 1명은 코드로 강제하지 않음 — 이유: ACADEMY_ADMIN은 시드로만 만든다.
- 서브 계정 재활성화 기능은 만들지 않음 (요청 범위 밖).
- 티켓 인계는 `src/server/staff-handoff.ts`(서버 액션 아님) — 이유: "use server" export는 권한 검사 없이 클라이언트가 부를 수 있음.
- 자동 배포는 다음 주로 미룸, 서드파티 액션 없이 ssh로 실행하는 초안 유지 — 이유: 사용자 선택.

## 주의 · 막힌 점
- 강사(INSTRUCTOR)는 배정된 반만 본다. 학생용 문구의 "담당 매니저"는 그대로 둠.
- 7dbde19 이전에 비활성화한 계정의 미완료 티켓은 옮기지 않았다.
- `docs/sync-status.md` 9장의 T1~T5와 D2~D5는 요청받지 않았다. 임의로 시작하지 않는다.
- DB 작업 규칙이 바뀌었다(90dcd8a): 작업 폴더 루트 `CLAUDE.md`의 "DB 작업" 절을 따른다.
- 이 PC의 자동 권한 분류기가 main push를 막은 적이 있다. 막히면 사용자가 직접 push.
- 이 PC에는 `gh`가 없다. Actions 결과는 사용자가 웹에서 확인.
- 개발 서버(포트 3333)가 켜진 채로 `next build`를 하지 않는다.

## 핵심 파일
- `docs/setup-guide.md` — 빈 PC 설치(0~10절), 다른 PC에서 이어 작업하기(11절)
- `README.md` — 가상 계정·역할별 메뉴
- `src/lib/access/checker.ts`, `src/lib/access/permissions.ts` — 서브 관리자 범위·권한표
- `src/server/sub-accounts.ts`, `src/server/staff-handoff.ts` — 서브 계정 액션, 티켓 인계
- `src/server/dashboard-queries.ts`, `src/app/app/academy/page.tsx` — 학원 전체 대시보드
- `src/components/shell/nav.ts` — 역할 라벨, 메뉴
- `deploy/docker-compose.yml`, `docs/user-tasks.md` 3-0 — 스테이징 수동 배포 절차

## 확인 방법
- `npm run lint` · `npx tsc --noEmit` · `npx vitest run`
- 개발 서버: `.claude/launch.json`의 `dev` (http://localhost:3333, `/api/health`)
