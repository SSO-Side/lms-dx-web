export async function askLLM(prompt: string) {
  const res = await fetch("http://127.0.0.1:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "qwen3:8b",
      prompt,
      stream: false, //조각으로 쪼개서 보냄
    }),
  });
  const data = await res.json();
  return data.response;
}

askLLM("백엔드 개발자 면접 질문 5개 생성해줘. 지원 동기, 경험 및 역량, 인성 및 협업, 입사 후 포부에 대해서").then(console.log);