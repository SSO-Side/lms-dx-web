"use client";

// 면접 페이지(수강생): 이력서·자기소개서 연동 현황과 AI 면접 질문 5개 생성.
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, FileText, Loader2, Sparkles } from "lucide-react";
import { AccessDenied } from "@/components/shell/AccessDenied";
import { PageHeader } from "@/components/shell/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { getInterviewPageDataAction, getQuestionsAction, type InterviewPageDataResult } from "@/server/interview";
import type { InterviewQuestion } from "@/lib/ai/interview";

type ReadyData = Extract<InterviewPageDataResult, { ok: true }>;

export default function InterviewPage() {
  const { cohortId } = useParams<{ cohortId: string }>();
  const [data, setData] = useState<ReadyData | null>(null);
  const [denied, setDenied] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!cohortId) return;
    let active = true;
    getInterviewPageDataAction(cohortId)
      .then((res) => {
        if (!active) return;
        if (!res.ok) setDenied(true);
        else setData(res);
      })
      .catch((e) => {
        console.error("[interview] 초기 조회 실패:", e);
        if (active) setLoadError("면접 정보를 불러오지 못했습니다. 새로고침해 주세요.");
      });
    return () => { active = false; };
  }, [cohortId]);

  if (denied) return <AccessDenied />;

  function handleEvent() {
    if (!data) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await getQuestionsAction(data.cohortId);
        if (!res.ok) setError(res.error);
        else setQuestions(res.questions);
      } catch {
        setError("오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  const hasDocs = Boolean(data?.resume || data?.coverLetter);
  const docs = data
    ? [
      { key: "resume", title: "이력서", doc: data.resume },
      { key: "cover", title: "자기소개서", doc: data.coverLetter },
    ]
    : [];

  return (
    <div className="mx-auto max-w-3xl lg:mx-0 lg:max-w-4xl">
      <PageHeader
        back={{ href: `/app/c/${data?.cohortId ?? cohortId}`, label: "홈" }}
        title="면접"
        description="작성한 이력서와 자기소개서를 바탕으로 면접을 대비합니다."
      />

      {loadError ? (
        <Alert tone="danger">{loadError}</Alert>
      ) : !data ? (
        <div className="grid gap-3 sm:grid-cols-2" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl border border-neutral-200 bg-card p-4" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {docs.map(({ key, title, doc }) => (
              <section key={key} className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-card p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-semibold text-neutral-900">
                      <FileText className="size-4 text-neutral-500" /> {title}
                    </span>
                    <span className={doc ? "inline-flex items-center gap-1 rounded-full bg-status-success-bg px-2 py-0.5 text-xs font-medium text-status-success-fg" : "rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600"}>
                      {doc && <CheckCircle2 className="size-3 text-status-success-solid" />}
                      {doc ? "연동됨" : "미연동"}
                    </span>
                  </div>
                  {doc ? (
                    <div className="space-y-1 text-xs text-neutral-500">
                      <div className="flex items-center gap-2">서류 상태 <StatusBadge domain="document" value={doc.status} /></div>
                      <p className="tabular-nums">최근 수정 {doc.updatedAt}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-500">저장된 {title}가 없습니다.</p>
                  )}
                </div>
                <Link
                  href={`/app/c/${data.cohortId}/resume`}
                  className={buttonVariants({ variant: doc ? "outline" : "default", size: "sm", className: "mt-4 w-full justify-center text-xs" })}
                >
                  {doc ? "내 서류에서 확인" : `${title} 작성하기`}
                </Link>
              </section>
            ))}
          </div>

          <div className="flex flex-col items-center gap-2 pt-2 text-center">
            {!hasDocs && <p className="text-sm text-neutral-500">면접 질문을 생성하려면 이력서나 자기소개서를 먼저 등록해 주세요.</p>}
            <Button type="button" onClick={handleEvent} disabled={!hasDocs || isPending} className="min-h-11 gap-2 px-5">
              {isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {questions.length > 0 ? "질문 다시 생성" : "AI 질문 생성"}
            </Button>
          </div>

          {error && <Alert tone="danger">{error}</Alert>}

          {questions.length > 0 && !isPending && (
            <ol className="space-y-3 pt-4">
              {questions.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-card p-4">
                  <span className="mt-0.5 shrink-0 text-sm font-semibold text-primary-700 tabular-nums">Q{idx + 1}</span>
                  <p className="text-base leading-relaxed text-neutral-900">{item.question}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}