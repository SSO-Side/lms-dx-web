// 면접 질문: 이력서·자기소개서 내용을 프롬프트용 텍스트로 합치고 LLM을 호출·파싱한다.
import { RESUME_FIELDS, type DocumentContent } from "@/lib/documents/forms";

export type DocumentInput = {
  resume: { content: DocumentContent } | null;
  coverLetter: { content: DocumentContent } | null;
};

export type InterviewQuestion = {
  question: string;
};

export type InterviewResult =
  | { ok: true; questions: InterviewQuestion[] }
  | { ok: false; error: string };

// 개인정보가 들어 있는 기본정보 항목은 제외한다 (docs/ai-integration.md).
const EXCLUDED_KEYS = new Set(["basic"]);
const TIMEOUT_MS = 60_000;
const MAX_ATTEMPTS = 3;
const FAIL_MESSAGE = "오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
const UNEXPECTED_SCRIPT_RE = /(?!\p{Script=Hangul})(?![A-Za-z])\p{L}/u;
const DECLARATIVE_ENDING = /(주세요|십시오|바랍니다|드립니다|습니다|입니다|합니다)\?$/;
const INTERROGATIVE_ENDING =
  /(나요|가요|까요|니까|[은는인신]지요|어떠세요|어떠셨어요|어땠어요|생각하세요|주시겠어요)\.?$/;

/** 이력서·자기소개서 내용을 프롬프트용 텍스트로 이어붙인다. 내용이 없으면 빈 문자열. */
export function buildDocumentText(docs: DocumentInput): string {
  const sections: string[] = [];

  if (docs.resume) {
    const lines = RESUME_FIELDS.filter((f) => !EXCLUDED_KEYS.has(f.key))
      .map((f) => {
        const value = docs.resume?.content[f.key]?.trim();
        return value ? `## ${f.label}\n${value}` : null;
      })
      .filter((line): line is string => line !== null);

    if (lines.length > 0) {
      sections.push(`[이력서]\n${lines.join("\n\n")}`);
    }
  }

  const coverBody = docs.coverLetter?.content.body?.trim();
  if (coverBody) {
    sections.push(`[자기소개서]\n${coverBody}`);
  }

  return sections.join("\n\n");
}

/** 4개 영역(총 5문항) 면접 질문 생성 프롬프트를 만든다. */
export function buildLLMPrompt(documentText: string): string {
  return `당신은 IT 분야 신입 채용 실무 면접관입니다.
아래 지원서를 바탕으로 판단 근거와 빈틈을 파고드는 심층 면접 질문 5개를 한국어 존댓말로 작성하세요.

[질문 구성 — 총 5개]
- 지원 동기 (1개): 이 직무를 택한 결정적 이유와 직무 이해도
- 경험 및 역량 (2개): 기술·방식 선택 근거(대안 비교), 문제 원인 추적, 개선 검증, 본인 기여 범위
- 인성 및 협업 (1개): 갈등·제약 상황에서의 판단 기준, 아쉬웠던 점과 개선 방향
- 입사 후 포부 (1개): 현재 부족한 역량 진단과 입사 초기 구체적 실행 계획

[규칙]
- 1질문 1경험: 한 질문에는 하나의 프로젝트나 경험만 다루고, 서로 다른 경험의 기술·성과를 섞지 마세요.
- 구체적 파고들기: 지원서의 구체적 표현을 짚어 묻고, "~해 보셨나요?", "~를 설명해 주세요" 같은 단순 확인·개념 질문은 쓰지 마세요.
- 날조 금지: 지원서에 없는 경험·수치·대규모 운영 경력을 지어내지 말고 신입 눈높이에 맞추세요.
- 5개 질문은 소재와 관점이 겹치지 않게 작성하세요.
- 서론·설명·영역명([지원 동기] 등) 없이 아래 형식의 질문 5개만 출력하세요.

[출력 형식]
1. 질문 내용
2. 질문 내용
3. 질문 내용
4. 질문 내용
5. 질문 내용

[지원자 서류]
${documentText.trim()}`;
}

/** LLM 응답에서 <think> 블록과 번호·영역 표기를 제거하고 질문 5개를 파싱한다. */
export function parseInterviewQuestions(raw: string): InterviewQuestion[] {
  const cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/gi, "")
    .trim();
  if (!cleaned) return [];

  // 줄 단위 순회 및 번호·글머리 기호 판별
  const questions: InterviewQuestion[] = [];
  for (const rawLine of cleaned.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const numbered = /^(?:\d+[.)]\s*|[-*•]\s*)/.test(line);
    const body = line
      .replace(/^(?:\d+[.)]\s*|[-*•]\s*)/, "")
      .replace(/^(?:\*\*)?\[[^\]]+\](?:\*\*)?\s*[:\-–—]?\s*/, "")
      .replace(/^\*\*|\*\*$/g, "")
      .trim();
    if (!body) continue;

    if (numbered) {
      questions.push({ question: body });
      continue;
    }

    // 한 질문이 여러 줄로 이어진 경우 직전 항목에 붙이고, 번호 없는 줄이면 새 항목으로 추가한다
    if (questions.length > 0 && !body.endsWith("?")) {
      questions[questions.length - 1].question += ` ${body}`;
    } else {
      questions.push({ question: body });
    }
  }

  return questions.slice(0, 5).map(({ question }) => ({
    question: QuestionPunctuation(question),
  }));
}

/** 평서형 어미 뒤의 `?`는 `.`으로, 의문형 어미 뒤의 `.`(또는 부호 누락)은 `?`로 보정한다. */
function QuestionPunctuation(question: string): string {
  if (DECLARATIVE_ENDING.test(question)) {
    return question.replace(DECLARATIVE_ENDING, "$1.");
  }
  if (INTERROGATIVE_ENDING.test(question)) {
    return question.replace(INTERROGATIVE_ENDING, "$1?");
  }
  return question;
}

/** 외국 문자(키릴·한자·일본어 등)가 포함됐는지 검사한다. */
export function hasUnexpectedScript(text: string): boolean {
  return UNEXPECTED_SCRIPT_RE.test(text);
}

async function requestLLM(prompt: string): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);

  try {
    const res = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qwen3:8b",
        prompt,
        stream: false,
        think: false,
      }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);

    const data = (await res.json()) as { response?: string };
    return data.response ?? "";
  } finally {
    clearTimeout(timer);
  }
}

/** 로컬 LLM을 호출해 면접 질문 5개를 생성한다. 파싱 실패나 외국 문자 혼입 시 최대 2회 재시도한다. */
export async function getInterviewQuestions(documentText: string): Promise<InterviewResult> {
  const prompt = buildLLMPrompt(documentText);

  try {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const raw = await requestLLM(prompt);
      const questions = parseInterviewQuestions(raw);

      if (questions.length === 0) {
        console.warn(`질문 파싱 실패 (${attempt}/${MAX_ATTEMPTS}, 응답 길이: ${raw.length})`);
        continue;
      }

      if (questions.some((q) => hasUnexpectedScript(q.question))) {
        console.warn(`외국 문자 혼입 감지 (${attempt}/${MAX_ATTEMPTS})`);
        continue;
      }

      return { ok: true, questions };
    }

    console.error(`질문 생성 실패 (${MAX_ATTEMPTS}회 시도 초과)`);
    return { ok: false, error: FAIL_MESSAGE };
  } catch (e) {
    const detail = e instanceof Error ? `${e.name}: ${e.message}` : "unknown";
    console.error(`LLM 호출 실패 (${detail})`);
    return { ok: false, error: FAIL_MESSAGE };
  }
}