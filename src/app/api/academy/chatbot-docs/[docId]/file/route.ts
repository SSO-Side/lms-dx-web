// 학원 공통 챗봇 문서(PDF·md·txt) 열람 API. 학원 문서 관리 권한 확인 → 자기 학원의 공통 문서만 → 서버가 전달한다 (직접 URL 없음).
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { canManageAcademyChatDocsPure } from "@/lib/access/checker";
import { getAcademyChatDocFile } from "@/server/chatbot-queries";
import { fileResponse } from "@/lib/storage/serve";
import { CHAT_DOC_MIME } from "@/lib/storage";

export async function GET(_req: Request, { params }: { params: Promise<{ docId: string }> }) {
  const { docId } = await params;
  const user = await getSessionUser();
  if (!user || !canManageAcademyChatDocsPure(user)) return new NextResponse("접근할 수 없습니다.", { status: 403 });
  const id = parseInt(docId, 10);
  const doc = id ? await getAcademyChatDocFile(user.academyId, id) : null;
  if (!doc) return new NextResponse("파일을 찾을 수 없습니다.", { status: 404 });
  // 형식은 서버가 정한 저장 키의 확장자로 판단한다 (업로드 때 checkChatDoc 통과). md·txt는 내려받기
  const mime = CHAT_DOC_MIME[doc.filePath.split(".").pop() ?? ""] ?? "application/octet-stream";
  return fileResponse({ key: doc.filePath, mime, fileName: doc.fileName });
}
