"use server";

// 면접(M8) 서버 액션: 면접 페이지 연동 서류 조회, 텍스트 조합 및 면접 질문을 생성한다.
import { Role, type DocumentStatus } from "@prisma/client";
import { requireCohortAccess, AccessDeniedError } from "@/lib/access/requireCohortAccess";
import {
  buildDocumentText,
  getInterviewQuestions,
  type InterviewResult,
} from "@/lib/ai/interview";
import { getInterviewDocuments } from "./document-queries";

export type InterviewDocMeta = { status: DocumentStatus; updatedAt: string };

export type InterviewPageDataResult =
  | {
      ok: true;
      cohortId: number;
      resume: InterviewDocMeta | null;
      coverLetter: InterviewDocMeta | null;
    }
  | { ok: false };

/** 면접 페이지 초기 조회(수강생): 본인 이력서·자기소개서 연동 상태만 돌려준다. */
export async function getInterviewPageDataAction(cohortId: string | number): Promise<InterviewPageDataResult> {
  try {
    const ctx = await requireCohortAccess(cohortId, "resume:own");
    if (ctx.role !== Role.STUDENT) return { ok: false };
    const docs = await getInterviewDocuments(ctx.cohortId, ctx.user.id);
    return {
      ok: true,
      cohortId: ctx.cohortId,
      resume: docs.resume ? { status: docs.resume.status, updatedAt: docs.resume.updatedAt } : null,
      coverLetter: docs.coverLetter
        ? { status: docs.coverLetter.status, updatedAt: docs.coverLetter.updatedAt }
        : null,
    };
  } catch (e) {
    if (e instanceof AccessDeniedError) return { ok: false };
    throw e;
  }
}

export type DocumentTextResult =
  | { ok: true; text: string }
  | { ok: false; error: string };

/** 로그인한 사용자의 이력서·자기소개서를 DB에서 조회해 프롬프트용 텍스트로 이어붙여 돌려준다. */
export async function getDocumentTextAction(cohortId: number): Promise<DocumentTextResult> {
  try {
    const ctx = await requireCohortAccess(cohortId, "resume:own");
    const docs = await getInterviewDocuments(ctx.cohortId, ctx.user.id);
    const text = buildDocumentText(docs);
    if (!text) return { ok: false, error: "저장된 이력서나 자기소개서가 없습니다." };
    return { ok: true, text };
  } catch (e) {
    if (e instanceof AccessDeniedError) return { ok: false, error: "권한이 없습니다." };
    throw e;
  }
}

/** 로그인한 사용자의 이력서·자기소개서를 바탕으로 LLM 면접 질문 5개를 생성한다. */
export async function getQuestionsAction(cohortId: number): Promise<InterviewResult> {
  try {
    const ctx = await requireCohortAccess(cohortId, "resume:own");
    const docs = await getInterviewDocuments(ctx.cohortId, ctx.user.id);
    const text = buildDocumentText(docs);
    if (!text) return { ok: false, error: "저장된 이력서나 자기소개서가 없습니다." };
    return await getInterviewQuestions(text);
  } catch (e) {
    if (e instanceof AccessDeniedError) return { ok: false, error: "권한이 없습니다." };
    throw e;
  }
}

