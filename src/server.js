// Máy chủ nhỏ: phục vụ trang trong public/ và gọi AI bằng khóa chung (nếu có đặt).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import Anthropic from "@anthropic-ai/sdk";
import { AppError, DEFAULT_MODEL, MAX_PROMPT, runClaude, toAppError } from "./claude.js";

const env = process.env;
const num = (v, d) => (v !== undefined && v !== "" && Number.isFinite(+v) ? +v : d);
const PORT = num(env.PORT, 3000);
const MODEL = env.MODEL || DEFAULT_MODEL;
const PER_IP = num(env.DAILY_LIMIT_PER_IP, 40);
const TOTAL = num(env.DAILY_LIMIT_TOTAL, 300);
const client = env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }) : null;

const FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/samples.js": ["samples.js", "text/javascript; charset=utf-8"],
  "/ai.js": ["ai.js", "text/javascript; charset=utf-8"],
};
const HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://api.anthropic.com https://api.openai.com https://generativelanguage.googleapis.com https://openrouter.ai; " +
    "frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
};

// Bộ đếm nằm trong bộ nhớ: về 0 khi sang ngày mới (UTC) hoặc khi khởi động lại máy chủ.
let day = "", total = 0, perIp = new Map();
function takeTurn(ip) {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; total = 0; perIp = new Map(); }
  const used = perIp.get(ip) || 0;
  if (used >= PER_IP) throw new AppError("quota", "bạn đã dùng hết lượt miễn phí hôm nay");
  if (total >= TOTAL) throw new AppError("quota", "hôm nay ứng dụng đã hết lượt miễn phí");
  perIp.set(ip, used + 1);
  total++;
}
// Khi app đứng sau proxy của nhà cung cấp, địa chỉ thật là mục cuối do proxy đó thêm vào.
const ipOf = (req) =>
  (env.TRUST_PROXY === "1" && req.headers["x-forwarded-for"]?.split(",").at(-1).trim()) || req.socket.remoteAddress;

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_PROMPT * 4) throw new AppError("bad_request", "yêu cầu quá dài");
    chunks.push(c);
  }
  let b;
  try { b = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { /* báo lỗi bên dưới */ }
  if (typeof b?.prompt !== "string" || !b.prompt.trim() || b.prompt.length > MAX_PROMPT)
    throw new AppError("bad_request", "yêu cầu không hợp lệ");
  return b;
}

const sendJSON = (res, status, data) => {
  res.writeHead(status, { ...HEADERS, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(data));
};
const errBody = (e) => ({ error: { code: e.code, message: e.message } });

async function handleAI(req, res) {
  let body;
  try {
    if (!client) throw new AppError("no_shared_key", "máy chủ chưa có khóa API chung");
    // Bắt buộc JSON để trang web khác không gửi thay người xem được (trình duyệt sẽ chặn vì CORS).
    if (!/^application\/json\b/.test(req.headers["content-type"] || "")) throw new AppError("bad_request", "yêu cầu không hợp lệ");
    body = await readBody(req);
    takeTurn(ipOf(req));
  } catch (e) {
    if (!(e instanceof AppError)) { res.destroy(); return; }
    sendJSON(res, e.code === "quota" ? 429 : e.code === "no_shared_key" ? 503 : 400, errBody(e));
    return;
  }
  // AI có thể mất hơn một phút. Gửi khoảng trắng đều đặn để proxy không ngắt kết nối;
  // JSON.parse bỏ qua khoảng trắng ở đầu.
  res.writeHead(200, { ...HEADERS, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.write(" ");
  const beat = setInterval(() => res.write(" "), 10000);
  let out;
  try {
    out = { text: await runClaude(client, { prompt: body.prompt, tier: body.tier, webSearch: body.webSearch === true, model: MODEL }) };
  } catch (e) {
    const err = toAppError(e);
    console.error("AI lỗi:", err.code, e?.status ?? "", e?.message ?? "");
    // Người dùng không sửa được khóa hay tiền của máy chủ, nên chỉ báo chung.
    out = errBody(["bad_key", "no_credit"].includes(err.code) ? new AppError("ai_error", "ứng dụng tạm thời chưa gọi được AI") : err);
  }
  clearInterval(beat);
  res.end(JSON.stringify(out));
}

createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  if (path === "/api/ai" && req.method === "POST") return handleAI(req, res);
  if (path === "/api/config") return sendJSON(res, 200, { shared: !!client });
  const f = Object.hasOwn(FILES, path) && FILES[path];
  if (!f || !["GET", "HEAD"].includes(req.method)) return sendJSON(res, 404, { error: { code: "not_found", message: "không tìm thấy" } });
  try {
    const data = await readFile(new URL("../public/" + f[0], import.meta.url));
    res.writeHead(200, { ...HEADERS, "content-type": f[1], "cache-control": "no-cache" });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch {
    sendJSON(res, 500, { error: { code: "not_built", message: "chưa chạy npm run build" } });
  }
}).listen(PORT, () => console.log(`Xưởng ý tưởng: http://localhost:${PORT} (${client ? "khóa chung, " + MODEL : "mỗi người tự nhập khóa"})`));
