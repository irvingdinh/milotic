async function streamSSE(
  url: string,
  body: Record<string, string>,
  onChunk: (content: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data: ")) continue;
        const data = trimmed.slice(6);
        if (data === "[DONE]") return;

        try {
          const parsed = JSON.parse(data);
          if (parsed.error) {
            onError(parsed.error);
            return;
          }
          if (parsed.content) onChunk(parsed.content);
        } catch {
          // skip malformed chunks
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export function streamAskAI(
  question: string,
  onChunk: (content: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  return streamSSE("/api/apps/ai/ask", { question }, onChunk, onError, signal);
}

export function streamImproveWriting(
  text: string,
  onChunk: (content: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  return streamSSE(
    "/api/apps/ai/improve-writing",
    { text },
    onChunk,
    onError,
    signal,
  );
}

export function streamGrammarCheck(
  text: string,
  onChunk: (content: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  return streamSSE(
    "/api/apps/ai/grammar-check",
    { text },
    onChunk,
    onError,
    signal,
  );
}

export function streamTranslation(
  text: string,
  targetLanguage: string,
  onChunk: (content: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  return streamSSE(
    "/api/apps/ai/translate",
    { text, targetLanguage },
    onChunk,
    onError,
    signal,
  );
}

export function streamSynonymAcronym(
  text: string,
  onChunk: (content: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  return streamSSE(
    "/api/apps/ai/synonym-acronym",
    { text },
    onChunk,
    onError,
    signal,
  );
}
