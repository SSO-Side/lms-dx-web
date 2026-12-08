// 챗봇 카드: 로그인한 사람이 보고 있는 반의 "내 과정" 요약(기간·강의실·수업 시간·남은 훈련일·휴강일).
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Widget } from "@/components/Widget";
import { formatYmdWithDow } from "@/lib/dates";

export interface CourseSummaryWidgetProps {
  name?: string;
  room?: string | null;
  startDate?: string;
  endDate?: string;
  weekly?: Record<string, [string, string]>;
  remainingDays?: number;
  upcomingHolidays?: string[];
  href?: string;
  error?: string;
}

const DOW = "일월화수목금토";
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

/** 요일별 시간표를 같은 시간끼리 묶는다: { 1..4: 09:00~17:40, 5: 09:00~16:40 } → ["월~목 09:00~17:40", "금 09:00~16:40"] */
export function summarizeWeekly(weekly: Record<string, [string, string]>): string[] {
  const lines: string[] = [];
  let run: number[] = [];
  const flush = () => {
    if (!run.length) return;
    const [s, e] = weekly[String(run[0])];
    const days = run.length > 2 ? `${DOW[run[0]]}~${DOW[run[run.length - 1]]}` : run.map((d) => DOW[d]).join("·");
    lines.push(`${days} ${s}~${e}`);
    run = [];
  };
  for (const d of WEEK_ORDER) {
    const t = weekly[String(d)];
    if (!t) {
      flush();
      continue;
    }
    const prev = run.length ? weekly[String(run[run.length - 1])] : null;
    if (prev && (prev[0] !== t[0] || prev[1] !== t[1])) flush();
    run.push(d);
  }
  flush();
  return lines;
}

export function CourseSummaryWidget({ name, room, startDate, endDate, weekly, remainingDays, upcomingHolidays, href, error }: CourseSummaryWidgetProps) {
  const schedule = weekly ? summarizeWeekly(weekly) : [];
  return (
    <Widget
      title="내 과정"
      subtitle={name}
      density="comfortable"
      error={error}
      action={
        href ? (
          <Link href={href} className="inline-flex min-h-11 items-center gap-0.5 text-sm text-primary-500 hover:underline">
            반 홈 <ChevronRight className="size-4" aria-hidden />
          </Link>
        ) : undefined
      }
    >
      {startDate && endDate && (
        <div className="space-y-3">
          <div>
            <p className="text-xs text-neutral-500">종강까지 남은 훈련일</p>
            <p className="mt-1 text-3xl font-semibold text-neutral-900 tabular-nums">
              {remainingDays ?? 0}
              <span className="ml-1 text-base font-medium text-neutral-500">일</span>
            </p>
          </div>
          <dl className="space-y-1.5 text-sm">
            {[
              ["기간", `${formatYmdWithDow(startDate)} ~ ${formatYmdWithDow(endDate)}`],
              ["강의실", room || "정해지지 않음"],
              ["수업 시간", schedule.length ? schedule.join(", ") : "정해지지 않음"],
              ["다가오는 휴강", upcomingHolidays?.length ? upcomingHolidays.map(formatYmdWithDow).join(", ") : "없음"],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <dt className="w-20 shrink-0 text-neutral-500">{k}</dt>
                <dd className="text-neutral-900 tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </Widget>
  );
}
