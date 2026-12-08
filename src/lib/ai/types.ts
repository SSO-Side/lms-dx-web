// 챗봇 API 요청·응답 타입과 zod 스키마 (docs/ai-integration.md 3.1). 외부 응답은 그대로 믿지 않고 검증한다.
import { z } from "zod";
import type { AttendanceResult, AttendanceTotal } from "@/lib/attendance/compute";

/** 챗봇 질문 길이 한도 */
export const CHAT_QUESTION_MAX = 500;
/** 근거 없을 때 고정 답변 */
export const CHAT_NO_ANSWER = "확인할 수 없습니다. 담당자에게 문의하세요.";

export const chatRequestSchema = z.object({
  sessionId: z.string().uuid(),
  question: z.string().trim().min(1).max(CHAT_QUESTION_MAX),
  role: z.enum(["STUDENT", "INSTRUCTOR", "MANAGER", "ACADEMY_ADMIN"]),
  cohortId: z.number().int().positive(),
  academyId: z.number().int().positive(),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const chatResponseSchema = z.object({
  answer: z.string(),
  // 쪽 번호가 없는 문서(md·txt)는 서비스가 page: null로 보낸다
  sources: z.array(z.object({ docId: z.number(), title: z.string(), page: z.number().nullish() })),
  grounded: z.boolean(),
  suggestedChips: z.array(z.string()).max(5).optional(),
  engineVersion: z.string(),
  // LMS가 카드를 붙일 주제(본인 출결 · 내 과정). 모르는 값이 와도 답은 살린다
  personalTopic: z.enum(["attendance", "course"]).optional().catch(undefined),
});
export type ChatResponse = z.infer<typeof chatResponseSchema>;

/** 챗봇 문서 제목 길이 한도 (서비스 업로드 API 기준) */
export const CHAT_DOC_TITLE_MAX = 100;

/** 문서 API 응답 (docs/ai-integration.md 3.2). LMS가 쓰는 칸만 검증한다 */
export const serviceDocSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["PROCESSING", "READY", "FAILED"]),
  error: z.string().nullish(),
  /** 글자가 없어 챗봇이 읽지 못한 PDF 쪽 번호 (그림·스캔 쪽). 예전 서비스는 보내지 않는다 */
  unreadPages: z.array(z.number().int().positive()).nullish(),
});
export type ServiceDoc = z.infer<typeof serviceDocSchema>;

/** 쪽 번호 목록 → DB 저장용 '2,6,9,11-15' (이어진 쪽은 범위로, 없으면 null) */
export function compactPages(pages: number[] | null | undefined): string | null {
  if (!pages?.length) return null;
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    parts.push(j > i ? `${sorted[i]}-${sorted[j]}` : String(sorted[i]));
    i = j;
  }
  return parts.join(",").slice(0, 300);
}

/** 답 아래에 붙는 본인 출결 카드. LMS가 계산하며 챗봇 서비스에는 보내지 않는다 */
export type ChatAttendanceCard =
  | { ok: true; result: AttendanceResult | null; total: AttendanceTotal; periodLabel?: string; lastClosedDate: string | null; excusedLimit: number | null }
  | { ok: false };

/** 답 아래에 붙는 내 과정 카드. 로그인한 사람이 보고 있는 반의 정보이며 챗봇 서비스에는 보내지 않는다 */
export type ChatCourseCard =
  | {
      ok: true;
      name: string;
      room: string | null;
      startDate: string;
      endDate: string;
      /** 요일(0=일 ~ 6=토)별 [시작, 끝] */
      weekly: Record<string, [string, string]>;
      /** 오늘(포함)부터 종강까지 남은 훈련일 */
      remainingDays: number;
      /** 오늘 이후 휴강일 (최대 3개) */
      upcomingHolidays: string[];
    }
  | { ok: false };

export type ChatResult ={ ok: true; data: ChatResponse } | { ok: false; error: string };
