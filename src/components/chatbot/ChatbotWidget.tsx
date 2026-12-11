"use client";

// 챗봇 위젯: 우하단 플로팅 버튼 + 대화창. 서버 액션으로만 질문하고(브라우저가 챗봇 서비스를 직접 부르지 않음),
// 오류·지연은 이 대화창 안에서만 표시한다. 근거가 없는 답변에는 담당자 문의(티켓) 링크를 함께 보여 준다.
import { useRef, useState, useTransition, useEffect } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, FileText, AlertTriangle } from "lucide-react";
import { askChatbotAction } from "@/server/chatbot";
import { CHAT_QUESTION_MAX, type ChatAttendanceCard, type ChatCourseCard } from "@/lib/ai/types";
import { AttendanceSummaryWidget } from "@/components/widgets/AttendanceSummaryWidget";
import { CourseSummaryWidget } from "@/components/widgets/CourseSummaryWidget";
import { Button } from "@/components/ui/button";

type Msg =
  | { from: "user"; text: string }
  | { from: "bot"; text: string; sources: { docId: number; title: string; page?: number | null }[]; grounded: boolean; attendance?: ChatAttendanceCard; course?: ChatCourseCard }
  | { from: "error"; text: string };

function ChatbotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      {/* 안테나 */}
      <line x1="16" y1="5" x2="16" y2="9.5" strokeWidth="2" strokeLinecap="round" className="stroke-primary-500" />
      <circle cx="16" cy="4.5" r="2" className="fill-primary-500" />
      {/* 양쪽 귀 */}
      <rect x="2.5" y="15" width="3" height="6" rx="1.5" className="fill-primary-300" />
      <rect x="26.5" y="15" width="3" height="6" rx="1.5" className="fill-primary-300" />
      {/* 머리 */}
      <rect x="5" y="9" width="22" height="18" rx="6" className="fill-primary-500" />
      {/* 얼굴 화면 */}
      <rect x="8.5" y="12.5" width="15" height="10" rx="3.5" className="fill-primary-50" />
      {/* 눈·미소 */}
      <circle cx="13" cy="16.8" r="1.55" className="fill-primary-700" />
      <circle cx="19" cy="16.8" r="1.55" className="fill-primary-700" />
      <path d="M14 19.8Q16 21.3 18 19.8" strokeWidth="1.5" strokeLinecap="round" className="stroke-primary-500" />
    </svg>
  );
}

/**
 * 대화창 번호(uuid v4). crypto.randomUUID는 https·localhost에서만 있어서,
 * 휴대폰으로 http://<PC 주소>에 접속하면 없었다. getRandomValues는 어디서나 된다.
 */
function newSessionId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** showSources: 답 아래 '근거: 문서명' 줄. 수강생 화면에서는 숨긴다(2026-12-11 진호님: 수강생에게는 필요 없음) */
export function ChatbotWidget({ cohortId, showSources = true }: { cohortId: number; showSources?: boolean }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [pending, startTransition] = useTransition();
  const sessionId = useRef<string>("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [msgs, pending, open]);

  const send = (text: string) => {
    const q = text.trim();
    if (!q || pending) return;
    if (!sessionId.current) sessionId.current = newSessionId();
    setMsgs((m) => [...m, { from: "user", text: q }]);
    setInput("");
    startTransition(async () => {
      try {
        const res = await askChatbotAction(cohortId, sessionId.current, q);
        setMsgs((m) => [...m, res.ok ? { from: "bot", text: res.data.answer, sources: res.data.sources, grounded: res.data.grounded, attendance: res.attendance, course: res.course } : { from: "error", text: res.error }]);
      } catch {
        setMsgs((m) => [...m, { from: "error", text: "답변을 받지 못했습니다. 잠시 후 다시 시도해 주세요." }]);
      }
    });
  };

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="챗봇"
          className="fixed inset-x-3 bottom-36 z-40 flex h-[min(32rem,calc(100dvh-11rem))] flex-col overflow-hidden rounded-xl border border-neutral-200 bg-card shadow-lg sm:inset-x-auto sm:right-6 sm:w-96 lg:bottom-24 lg:h-[min(34rem,calc(100dvh-8rem))]"
        >
          <header className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
            <div className="flex items-center gap-2">
              <ChatbotIcon className="size-7 shrink-0" />
              <h1 className="translate-y-0.5 text-base font-semibold text-neutral-900">학원 안내 챗봇</h1>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="챗봇 닫기" className="cursor-pointer">
              <X />
            </Button>
          </header>

          {/* 카드·문의 링크를 누르면 창을 닫는다: 챗봇은 반 레이아웃에 붙어 있어 이동해도 창이 남고, 이미 반 홈이면 '반 홈'을 눌러도 아무 변화가 없어 보인다 */}
          <div
            className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
            aria-live="polite"
            onClickCapture={(e) => {
              if ((e.target as HTMLElement).closest("a[href]")) setOpen(false);
            }}
          >
            {msgs.length === 0 && (
              <p className="rounded-md bg-neutral-100 px-3 py-2 text-sm text-neutral-600">
                궁금한 점을 물어보세요. (예: 공결 인정 기준)
                <br />
                <span className="text-xs text-neutral-500">개인정보(이름·연락처 등)는 입력하지 마세요.</span>
              </p>
            )}
            {msgs.map((m, i) =>
              m.from === "user" ? (
                <div key={i} className="ml-8 rounded-lg bg-primary-500 px-3 py-2 text-sm whitespace-pre-wrap text-white">
                  {m.text}
                </div>
              ) : m.from === "error" ? (
                <div key={i} role="alert" className="flex items-start gap-2 rounded-lg bg-status-danger-bg px-3 py-2 text-sm text-status-danger-fg">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {m.text}
                </div>
              ) : (
                <div key={i} className="space-y-2">
                  <div className="mr-8 space-y-2 rounded-lg bg-neutral-100 px-3 py-2 text-sm text-neutral-900">
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    {showSources && m.sources.length > 0 && (
                      <ul className="space-y-0.5 border-t border-neutral-200 pt-2 text-xs text-neutral-600">
                        {m.sources.map((s) => (
                          <li key={`${s.docId}-${s.page ?? 0}`} className="flex items-center gap-1">
                            <FileText className="size-3.5 shrink-0" aria-hidden />
                            근거: {s.title}
                            {s.page ? ` ${s.page}쪽` : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                    {!m.grounded && (
                      <Link href={`/app/c/${cohortId}/tickets`} className="inline-block text-xs font-medium text-primary-500 underline underline-offset-2">
                        담당자에게 문의하기
                      </Link>
                    )}
                  </div>
                  {m.attendance && (
                    <AttendanceSummaryWidget
                      result={m.attendance.ok ? m.attendance.result : null}
                      total={m.attendance.ok ? m.attendance.total : undefined}
                      periodLabel={m.attendance.ok ? m.attendance.periodLabel : undefined}
                      lastClosedDate={m.attendance.ok ? m.attendance.lastClosedDate : null}
                      excusedLimit={m.attendance.ok ? m.attendance.excusedLimit : null}
                      href={`/app/c/${cohortId}/attendance`}
                      error={m.attendance.ok ? undefined : "출결을 불러오지 못했습니다. '자세히'에서 확인해 주세요."}
                    />
                  )}
                  {m.course && (
                    <CourseSummaryWidget
                      {...(m.course.ok ? m.course : {})}
                      href={`/app/c/${cohortId}`}
                      error={m.course.ok ? undefined : "과정 정보를 불러오지 못했습니다. '반 홈'에서 확인해 주세요."}
                    />
                  )}
                </div>
              )
            )}
            {pending && <p className="text-xs text-neutral-500">답변을 찾는 중입니다…</p>}
            <div ref={endRef} />
          </div>

          <form
            className="flex items-center gap-2 border-t border-neutral-200 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={CHAT_QUESTION_MAX}
              placeholder="질문을 입력하세요"
              aria-label="챗봇 질문"
              className="h-10 min-w-0 flex-1 rounded-md border border-neutral-300 bg-card px-3 text-sm text-neutral-900 placeholder:text-neutral-500"
            />
            <Button type="submit" disabled={pending || !input.trim()} aria-label="질문 보내기" className="cursor-pointer">
              <Send />
            </Button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "챗봇 닫기" : "챗봇 열기"}
        aria-expanded={open}
        className="fixed right-4 bottom-20 z-40 flex size-12 cursor-pointer items-center justify-center rounded-full bg-primary-500 text-white shadow-lg transition-colors duration-150 hover:bg-primary-600 active:bg-primary-700 sm:right-6 lg:bottom-6"
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
      </button>
    </>
  );
}
