// Thay cho window.claude khi trang chạy ngoài claude.ai. Có hai cách gọi AI:
// - khóa riêng: trình duyệt gọi thẳng api.anthropic.com, khóa không đi qua máy chủ của app;
// - khóa chung: gọi /api/ai trên máy chủ của app (nếu máy chủ có đặt khóa).
import Anthropic from "@anthropic-ai/sdk";
import { AppError, DEFAULT_MODEL, parseJSON, runClaude, toAppError } from "./claude.js";

const K = "xyt-key", M = "xyt-model";
const read = (s, k) => { try { return s.getItem(k) || ""; } catch { return ""; } };
export const getKey = () => read(sessionStorage, K) || read(localStorage, K);
export const getModel = () => read(localStorage, M) || DEFAULT_MODEL;
export function setKey(key, model, remember) {
  sessionStorage.removeItem(K);
  localStorage.removeItem(K);
  localStorage.setItem(M, model);
  if (key) (remember ? localStorage : sessionStorage).setItem(K, key);
}

async function viaServer(body) {
  let r;
  try {
    const res = await fetch("api/ai", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    r = await res.json();
  } catch {
    throw new AppError("ai_error", "mất kết nối với máy chủ");
  }
  if (r.error) throw new AppError(r.error.code, r.error.message);
  return r.text;
}

async function viaOwnKey(body, apiKey) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  try {
    return await runClaude(client, { ...body, model: getModel() });
  } catch (e) {
    throw toAppError(e);
  }
}

export async function hasSharedKey() {
  try {
    const r = await fetch("api/config");
    return r.ok && (await r.json()).shared === true;
  } catch {
    return false;
  }
}

/** Trả về hàm có cùng cách dùng với `sample` của claude.ai, hoặc null nếu chưa có khóa nào. */
export function connect(shared) {
  if (!getKey() && !shared) return null;
  const ask = (prompt, o = {}) => {
    const body = { prompt, tier: o.modelTier, webSearch: !!o.webSearch };
    const key = getKey();
    return key ? viaOwnKey(body, key) : viaServer(body);
  };
  const sample = async (prompt, o) => ({ text: await ask(prompt, o) });
  sample.json = async (prompt, o) => parseJSON(await ask(prompt, o));
  sample.limits = async () => ({ webSearch: true });
  return sample;
}
