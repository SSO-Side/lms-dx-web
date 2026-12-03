// 서류(M7) 화면 라벨: 서류 유형·상태 이름, 전이 버튼 문구, AI 활용 동의 문구.
import type { DocumentStatus, DocumentType } from "@prisma/client";

/** 서류 유형 이름 */
export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  RESUME: "이력서",
  COVER_LETTER: "자기소개서",
  PORTFOLIO: "포트폴리오",
};

/** 서류 상태 이름 */
export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  DRAFT: "초안",
  IN_REVIEW: "첨삭 중",
  DONE: "완성",
};

/** 서류 상태 진행 순서 */
export const DOCUMENT_STATUSES: DocumentStatus[] = ["DRAFT", "IN_REVIEW", "DONE"];

/** 전이 버튼 문구 (to 기준, 역할마다 버튼이 겹치지 않음) */
export const DOCUMENT_TRANSITION_LABELS: Record<DocumentStatus, string> = {
  IN_REVIEW: "첨삭 요청",
  DONE: "완성 처리",
  DRAFT: "수정 요청",
};
