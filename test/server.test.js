import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fakeClaude, sse } from "./fake-claude.js";

let port = 34100;
async function start(t, env = {}) {
  const p = ++port;
  const { ANTHROPIC_API_KEY, ...base } = process.env;
  const child = spawn(process.execPath, ["src/server.js"], { env: { ...base, PORT: p, ...env }, stdio: ["ignore", "pipe", "ignore"] });
  t.after(() => child.kill());
  await new Promise((ok) => child.stdout.once("data", ok));
  const url = `http://127.0.0.1:${p}`;
  return { url, ai: (b, h = {}) => fetch(url + "/api/ai", { method: "POST", headers: { "content-type": "application/json", ...h }, body: JSON.stringify(b) }) };
}
async function shared(t, respond, env) {
  const fake = await fakeClaude(respond);
  t.after(fake.close);
  return { fake, ...(await start(t, { ANTHROPIC_API_KEY: "sk-test", ANTHROPIC_BASE_URL: fake.url, ...env })) };
}

test("không có khóa chung: báo cho trang biết và từ chối gọi AI", async (t) => {
  const s = await start(t);
  assert.deepEqual(await (await fetch(s.url + "/api/config")).json(), { shared: false });
  const r = await s.ai({ prompt: "x" });
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error.code, "no_shared_key");
});

test("khóa chung: gọi đúng model và trả lời được", async (t) => {
  const s = await shared(t);
  const r = await (await s.ai({ prompt: "vẽ", tier: "complex", webSearch: true, model: "model-khac" })).json();
  assert.match(r.text, /^<svg/);
  const { body } = s.fake.calls[0];
  assert.equal(body.model, "claude-opus-5-6");
  assert.equal(body.output_config.effort, "medium");
  assert.equal(body.tools[0].name, "web_search");
});

test("chặn khi hết lượt theo người và theo tổng", async (t) => {
  const s = await shared(t, undefined, { DAILY_LIMIT_PER_IP: "1", DAILY_LIMIT_TOTAL: "2", TRUST_PROXY: "1" });
  // Mục đầu do người gọi tự khai nên không được tin; mục cuối do proxy thêm.
  const from = (ip, fakeIp = "9.9.9.9") => s.ai({ prompt: "vẽ" }, { "x-forwarded-for": `${fakeIp}, ${ip}` });
  assert.equal((await from("1.1.1.1")).status, 200);
  assert.equal((await from("1.1.1.1", "8.8.8.8")).status, 429);
  assert.equal((await from("2.2.2.2")).status, 200);
  assert.equal((await from("3.3.3.3")).status, 429);
  assert.equal(s.fake.calls.length, 2);
});

test("tiếp tục khi AI tạm dừng giữa lúc tìm web", async (t) => {
  const s = await shared(t, (b, n) => (n === 1 ? sse("một ", "pause_turn") : sse("hai")));
  assert.equal((await (await s.ai({ prompt: "vẽ" })).json()).text, "một hai");
  assert.equal(s.fake.calls[1].body.messages[1].role, "assistant");
});

test("không lộ lỗi khóa của máy chủ, báo đúng khi AI bận", async (t) => {
  const codes = [401, 429];
  const s = await shared(t, (b, n) => ({ status: codes[n - 1], json: { type: "error", error: { type: "x", message: "bí mật" } } }));
  assert.equal((await (await s.ai({ prompt: "vẽ" })).json()).error.code, "ai_error");
  assert.equal((await (await s.ai({ prompt: "vẽ" })).json()).error.code, "rate_limited");
});

test("từ chối yêu cầu sai và đường dẫn lạ", async (t) => {
  const s = await shared(t);
  assert.equal((await s.ai({ prompt: "x".repeat(40001) })).status, 400);
  assert.equal((await s.ai({ prompt: "vẽ" }, { "content-type": "text/plain" })).status, 400);
  assert.equal((await fetch(s.url + "/..%2fpackage.json")).status, 404);
  assert.equal((await fetch(s.url + "/package.json")).status, 404);
  assert.equal(s.fake.calls.length, 0);
});
