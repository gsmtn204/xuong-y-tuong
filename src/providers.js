// Các AI mà người dùng có thể chọn khi nhập khóa riêng. Tên model kiểm tra ngày 27/12/2026.
import Anthropic from "@anthropic-ai/sdk";
import { AppError, DEFAULT_MODEL, SYSTEM, runClaude, toAppError } from "./claude.js";

export const PROVIDERS = {
  gemini: {
    name: "Gemini (Google)",
    free: true,
    keyURL: "https://aistudio.google.com/apikey",
    note: "Có gói miễn phí, giới hạn số lượt mỗi ngày. Google yêu cầu người dùng từ 18 tuổi, và có thể dùng nội dung ở gói miễn phí để cải thiện sản phẩm, nên đừng nhập thông tin riêng tư.",
    models: [["gemini-3.5-flash-lite", "Flash-Lite: nhiều lượt miễn phí hơn"], ["gemini-3.8-flash", "Flash: tốt hơn, ít lượt miễn phí"]],
    parallel: 1,
    ask: (o) => chat("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", o, { reasoning_effort: effort(o) }),
  },
  openrouter: {
    name: "OpenRouter (nhiều AI miễn phí)",
    free: true,
    keyURL: "https://openrouter.ai/settings/keys",
    note: "Mỗi lần hỏi, OpenRouter chọn ngẫu nhiên một AI miễn phí, nên ý tưởng đa dạng nhưng chất lượng không đều. Tài khoản chưa nạp tiền có khoảng 50 lượt mỗi ngày. Một số AI miễn phí có thể lưu nội dung, nên đừng nhập thông tin riêng tư.",
    models: [["openrouter/free", "Tự chọn AI miễn phí"]],
    parallel: 1,
    ask: (o) => chat("https://openrouter.ai/api/v1/chat/completions", o),
  },
  openai: {
    name: "ChatGPT (OpenAI)",
    keyURL: "https://platform.openai.com/api-keys",
    note: "Trả tiền theo lượng dùng cho OpenAI. Gói ChatGPT Plus không bao gồm khóa API, bạn cần nạp tiền riêng ở trang API.",
    models: [["gpt-6-luna", "GPT-6 Luna: rẻ nhất"], ["gpt-6.1-terra", "GPT-6.1 Terra: cân bằng"], ["gpt-6.2-sol", "GPT-6.2 Sol: tốt hơn, giá cao hơn"], ["gpt-6.3-astra", "GPT-6.3 Astra: mạnh nhất, giá cao nhất"]],
    parallel: 3,
    webSearch: true,
    ask: openaiResponses,
  },
  claude: {
    name: "Claude (Anthropic)",
    keyURL: "https://platform.claude.com/settings/keys",
    note: "Trả tiền theo lượng dùng cho Anthropic. Gói Claude Pro không bao gồm khóa API.",
    models: [[DEFAULT_MODEL, "Opus: đẹp nhất, giá cao nhất"], ["claude-sonnet-5-6", "Sonnet: giá bằng nửa Opus"], ["claude-haiku-5-5", "Haiku: rẻ nhất, ảnh đơn giản hơn"]],
    parallel: 3,
    webSearch: true,
    ask: async ({ apiKey, ...o }) => {
      try {
        return await runClaude(new Anthropic({ apiKey, dangerouslyAllowBrowser: true }), o);
      } catch (e) {
        throw toAppError(e);
      }
    },
  },
};

const effort = (o) => (o.tier === "complex" ? "medium" : "low");
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Gửi một yêu cầu JSON; gói miễn phí hay báo "quá nhanh" nên chờ rồi thử lại vài lần. */
export async function postJSON(url, apiKey, body, wait = sleep) {
  for (let attempt = 0; ; attempt++) {
    let res, data;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + apiKey },
        body: JSON.stringify(body),
      });
      data = await res.json().catch(() => null);
    } catch {
      throw new AppError("ai_error", "không kết nối được với AI, hãy kiểm tra mạng");
    }
    const err = (Array.isArray(data) ? data[0] : data)?.error;
    if (res.ok && data && !err) return data;
    // OpenRouter có thể trả mã 200 kèm lỗi bên trong.
    const status = res.ok ? +err?.code || 500 : res.status;
    const text = `${err?.code ?? ""} ${err?.type ?? ""} ${err?.message ?? ""}`;
    if (status === 402 || /insufficient_quota|billing_hard_limit/.test(text)) throw new AppError("no_credit", "tài khoản API đã hết tiền");
    if (status === 401 || status === 403 || /api key/i.test(text)) throw new AppError("bad_key", "khóa API không hợp lệ hoặc không có quyền");
    if (status === 404) throw new AppError("bad_model", "không tìm thấy model này, hãy chọn model khác ở đầu trang");
    const busy = status === 429 || status >= 500;
    if (busy && attempt < 3) {
      const after = +res.headers.get("retry-after");
      await wait(Math.min(after > 0 ? after * 1000 : 15000 * (attempt + 1), 60000));
      continue;
    }
    if (busy) throw new AppError("rate_limited", "AI đang bận hoặc đã hết lượt");
    throw new AppError("ai_error", (err?.message || "AI báo lỗi " + status).slice(0, 200));
  }
}

async function chat(url, { apiKey, model, prompt }, extra = {}) {
  const r = await postJSON(url, apiKey, {
    model,
    messages: [{ role: "system", content: SYSTEM }, { role: "user", content: prompt }],
    ...extra,
  });
  const c = r.choices?.[0];
  if (c?.finish_reason === "length") throw new AppError("too_long", "câu trả lời của AI quá dài nên bị cắt");
  if (c?.finish_reason === "content_filter") throw new AppError("refused", "AI từ chối yêu cầu này, hãy đổi mô tả khác");
  if (!c?.message?.content) throw new AppError("ai_error", "AI không trả lời");
  return c.message.content;
}

async function openaiResponses({ apiKey, model, prompt, tier, webSearch }) {
  const r = await postJSON("https://api.openai.com/v1/responses", apiKey, {
    model,
    instructions: SYSTEM,
    input: prompt,
    reasoning: { effort: effort({ tier }) },
    max_output_tokens: 32000,
    store: false,
    ...(webSearch ? { tools: [{ type: "web_search" }] } : {}),
  });
  const parts = (r.output || []).filter((x) => x.type === "message").flatMap((x) => x.content || []);
  if (r.status === "incomplete") throw new AppError("too_long", "câu trả lời của AI bị cắt giữa chừng");
  if (parts.some((p) => p.type === "refusal")) throw new AppError("refused", "AI từ chối yêu cầu này, hãy đổi mô tả khác");
  const text = parts.filter((p) => p.type === "output_text").map((p) => p.text).join("");
  if (!text) throw new AppError("ai_error", "AI không trả lời");
  return text;
}
