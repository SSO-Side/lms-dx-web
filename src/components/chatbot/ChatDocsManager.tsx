"use client";

// 학원 문서 관리(클라이언트): 챗봇 근거 문서(PDF·MD·TXT) 등록 폼, 목록, 삭제 확인.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileText, RefreshCw, Trash2, TriangleAlert } from "lucide-react";
import { uploadAcademyChatDocAction, deleteAcademyChatDocAction } from "@/server/chatbot";
import type { ChatDocItem } from "@/server/chatbot-queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Widget } from "@/components/Widget";
import { StatusBadge } from "@/components/StatusBadge";
import { CHAT_DOC_TITLE_MAX } from "@/lib/ai/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

const AUDIENCE_LABELS = { ALL: "전체", STUDENT: "수강생", INSTRUCTOR: "교직원" } as const;
const selectCls = "h-10 w-full rounded-md border border-neutral-300 bg-card px-3 text-sm text-neutral-900";

/** 문서 한 건: 제목(파일 열기), 대상·상태·크기. action은 삭제 버튼 같은 행 동작 */
function DocRow({ doc: d, fileHref, action }: { doc: ChatDocItem; fileHref: string; action?: React.ReactNode }) {
  return (
    <li className="flex items-start justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <a href={fileHref} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm font-medium text-primary-500 hover:underline">
          <FileText className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{d.title}</span>
        </a>
        <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
          <Badge variant="outline">{AUDIENCE_LABELS[d.audience]}</Badge>
          <StatusBadge domain="chatDoc" value={d.status} />
          {d.sizeLabel} · {d.dateLabel} · {d.uploaderName}
        </p>
        {d.status === "FAILED" && <p className="mt-1 text-xs text-status-danger-fg">{d.error ?? "문서를 처리하지 못했습니다."} 삭제한 뒤 다시 등록해 주세요.</p>}
        {d.status === "UNSYNCED" && <p className="mt-1 text-xs text-neutral-500">챗봇에 전달되지 않은 문서입니다. 삭제한 뒤 다시 등록해 주세요.</p>}
        {d.status === "READY" && d.unreadPages && (
          <p className="mt-1 flex items-start gap-1 text-xs text-status-warning-fg">
            <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
            <span>{d.unreadPages}쪽은 그림이라 챗봇이 읽지 못합니다. 필요한 내용은 FAQ(MD·TXT)로 정리해 올려 주세요.</span>
          </p>
        )}
      </div>
      {action}
    </li>
  );
}

/** 학원 문서 등록·삭제 화면 */
export function ChatDocsManager({ docs }: { docs: ChatDocItem[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [target, setTarget] = useState<ChatDocItem | null>(null);
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setError(null);
    setSaved(null);
    startTransition(async () => {
      const res = await uploadAcademyChatDocAction(fd);
      if (!res.ok) return setError(res.error);
      form.reset();
      setSaved(res.status === "PROCESSING" ? "문서를 등록했습니다. 챗봇이 처리 중이라 잠시 후부터 답변에 쓰입니다." : "문서를 등록했습니다.");
      router.refresh();
    });
  };

  const remove = () => {
    if (!target) return;
    startTransition(async () => {
      const res = await deleteAcademyChatDocAction(target.id);
      if (!res.ok) setError(res.error);
      else setSaved("문서를 삭제했습니다.");
      setTarget(null);
      router.refresh();
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {saved && <Alert tone="success" className="lg:col-span-2">{saved}</Alert>}
      {error && <Alert tone="danger" className="lg:col-span-2">{error}</Alert>}

      <Widget title="매뉴얼 문서 등록" subtitle="모든 반의 챗봇이 답변 근거로 쓰는 문서입니다. PDF·MD·TXT, 10MB 이하.">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="cd-title">문서 제목</Label>
            <Input id="cd-title" name="title" required maxLength={CHAT_DOC_TITLE_MAX} placeholder="예: 운영 매뉴얼" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cd-file">문서 파일</Label>
            <Input id="cd-file" name="file" type="file" accept=".pdf,.md,.txt,application/pdf,text/markdown,text/plain" required />
            <p className="text-xs text-neutral-500">FAQ처럼 직접 정리한 자료는 MD·TXT(UTF-8)로 올릴 수 있습니다.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cd-audience">열람 대상</Label>
            <select id="cd-audience" name="audience" defaultValue="ALL" className={selectCls}>
              <option value="ALL">전체</option>
              <option value="STUDENT">수강생</option>
              <option value="INSTRUCTOR">교직원(강사·관리자)</option>
            </select>
          </div>
          <Button type="submit" disabled={pending} className="cursor-pointer">
            {pending ? "등록 중…" : "등록"}
          </Button>
        </form>
      </Widget>

      <Widget title="등록된 학원 문서" subtitle={`${docs.length}개`} empty={docs.length === 0 ? { message: "아직 등록된 매뉴얼이 없습니다. 왼쪽에서 문서를 등록해 주세요." } : false}>
        {docs.some((d) => d.status === "PROCESSING") && (
          <Button variant="outline" size="sm" onClick={() => router.refresh()} className="mb-2 cursor-pointer">
            <RefreshCw />
            상태 새로고침
          </Button>
        )}
        <ul className="divide-y divide-neutral-200">
          {docs.map((d) => (
            <DocRow
              key={d.id}
              doc={d}
              fileHref={`/api/academy/chatbot-docs/${d.id}/file`}
              action={
                <Button variant="destructive-outline" size="sm" onClick={() => setTarget(d)} aria-label={`${d.title} 삭제`} className="cursor-pointer">
                  <Trash2 />
                  삭제
                </Button>
              }
            />
          ))}
        </ul>
      </Widget>

      <Dialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>문서를 삭제할까요?</DialogTitle>
            <DialogDescription>「{target?.title}」을 삭제하면 챗봇이 더 이상 이 문서를 근거로 쓰지 않으며 되돌릴 수 없습니다.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTarget(null)} className="cursor-pointer">취소</Button>
            <Button variant="destructive" onClick={remove} disabled={pending} className="cursor-pointer">삭제</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
