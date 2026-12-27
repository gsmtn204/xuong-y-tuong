// Thay cho window.claude khi trang chạy ngoài claude.ai. Có hai cách gọi AI:
// - khóa riêng: trình duyệt gọi thẳng nhà cung cấp AI, khóa không đi qua máy chủ của app;
// - khóa chung: gọi /api/ai trên máy chủ của app (nếu máy chủ có đặt khóa Claude).
import { AppError, parseJSON } from "./claude.js";
import { PROVIDERS } from "./providers.js";

export { PROVIDERS };
const read = (s, k) => { try { return s.getItem(k) || ""; } catch { return ""; } };
// Bản đầu chỉ có Claude và lưu ở "xyt-key", "xyt-model": giữ nguyên để người cũ không mất khóa.
const K = (p) => (p === "claude" ? "xyt-key" : "xyt-key-" + p), M = (p) => (p === "claude" ? "xyt-model" : "xyt-model-" + p);

export const getProvider = (shared) => {
  const p = read(localStorage, "xyt-ai");
  return Object.hasOwn(PROVIDERS, p) ? p : shared || getKey("claude") ? "claude" : "gemini";
};
export const setProvider = (p) => localStorage.setItem("xyt-ai", p);
export const getKey = (p) => read(sessionStorage, K(p)) || read(localStorage, K(p));
export const isKept = (p) => !!read(localStorage, K(p));
export const getModel = (p) => read(localStorage, M(p)) || PROVIDERS[p].models[0][0];
export function setKey(p, key, model, remember) {
  sessionStorage.removeItem(K(p));
  localStorage.removeItem(K(p));
  localStorage.setItem(M(p), model);
  if (key) (remember ? localStorage : sessionStorage).setItem(K(p), key);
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

export async function hasSharedKey() {
  try {
    const r = await fetch("api/config");
    return r.ok && (await r.json()).shared === true;
  } catch {
    return false;
  }
}

/** Trả về hàm có cùng cách dùng với `sample` của claude.ai, hoặc null nếu AI đang chọn chưa có khóa. */
export function connect(shared) {
  const id = getProvider(shared), p = PROVIDERS[id], apiKey = getKey(id), model = getModel(id);
  if (!apiKey && !(shared && id === "claude")) return null;
  const ask = (prompt, o = {}) => {
    const body = { prompt, tier: o.modelTier, webSearch: !!o.webSearch };
    return apiKey ? p.ask({ ...body, apiKey, model }) : viaServer(body);
  };
  const sample = async (prompt, o) => ({ text: await ask(prompt, o) });
  sample.json = async (prompt, o) => parseJSON(await ask(prompt, o));
  sample.limits = async () => ({ webSearch: !!p.webSearch });
  sample.parallel = p.parallel;
  sample.label = p.name.replace(/ \(.*/, "");
  return sample;
}
