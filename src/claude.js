// Phần gọi Claude dùng chung cho máy chủ và trình duyệt.
export const DEFAULT_MODEL = "claude-opus-5-6";
export const MAX_PROMPT = 40000;

export const SYSTEM =
  "Bạn là trợ lý của ứng dụng Xưởng ý tưởng: chỉ gợi ý, minh họa và hướng dẫn vẽ hoặc làm đồ thủ công. " +
  "Người dùng có thể là trẻ em, nên nội dung phải an toàn và phù hợp mọi lứa tuổi. " +
  "Nếu yêu cầu không liên quan đến vẽ hoặc thủ công, từ chối bằng một câu ngắn.";

export class AppError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

/** Gọi Claude một lần và trả về toàn bộ phần chữ. */
export async function runClaude(client, { prompt, tier, webSearch, model = DEFAULT_MODEL }) {
  const params = {
    model,
    max_tokens: 32000,
    system: SYSTEM,
    output_config: { effort: tier === "complex" ? "medium" : "low" },
  };
  // Khi bộ lọc an toàn từ chối nhầm, API tự thử lại bằng model khác. Haiku không hỗ trợ.
  if (!model.includes("haiku")) {
    params.betas = ["server-side-fallback-2026-07-01"];
    params.fallbacks = "default";
  }
  if (webSearch) params.tools = [{ type: "web_search_20260318", name: "web_search", max_uses: 3 }];

  const messages = [{ role: "user", content: prompt }];
  let text = "";
  for (let turn = 0; turn < 4; turn++) {
    const msg = await client.beta.messages.stream({ ...params, messages }).finalMessage();
    text += msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
    if (msg.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: msg.content });
      if (msg.container?.id) params.container = msg.container.id;
      continue;
    }
    if (msg.stop_reason === "refusal") throw new AppError("refused", "AI từ chối yêu cầu này, hãy đổi mô tả khác");
    if (msg.stop_reason === "max_tokens") throw new AppError("too_long", "câu trả lời của AI quá dài nên bị cắt");
    return text;
  }
  throw new AppError("too_long", "AI tìm kiếm quá lâu");
}

/** Đổi lỗi của SDK thành mã lỗi mà giao diện hiểu. */
export function toAppError(e) {
  if (e instanceof AppError) return e;
  const type = e?.error?.error?.type || e?.type;
  if (e?.status === 401 || e?.status === 403) return new AppError("bad_key", "khóa API không hợp lệ hoặc không có quyền");
  if (/credit balance|billing/i.test(e?.message || "") || type === "billing_error")
    return new AppError("no_credit", "tài khoản API đã hết tiền");
  if (e?.status === 429 || e?.status === 529 || type === "overloaded_error" || type === "rate_limit_error")
    return new AppError("rate_limited", "AI đang bận");
  return new AppError("ai_error", "không gọi được AI");
}

/** Lấy JSON từ câu trả lời, kể cả khi AI kèm chữ hoặc dấu ``` xung quanh. */
export function parseJSON(text) {
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  try {
    return JSON.parse(text.slice(a, b + 1));
  } catch {
    throw new AppError("bad_json", "AI trả lời sai định dạng");
  }
}
