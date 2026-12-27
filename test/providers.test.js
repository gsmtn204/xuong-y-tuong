import { test } from "node:test";
import assert from "node:assert/strict";
import { PROVIDERS, postJSON } from "../src/providers.js";

const reply = (status, json, headers) => new Response(JSON.stringify(json), { status, headers });
function mock(t, ...replies) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    calls.push({ url, auth: init.headers.authorization, body: JSON.parse(init.body) });
    return replies.shift();
  });
  return calls;
}
const code = (c) => (e) => e.code === c;
const o = { apiKey: "k", model: "m", prompt: "vẽ", tier: "default" };

test("Gemini và OpenRouter trả lời qua chat completions", async (t) => {
  const ok = () => reply(200, { choices: [{ finish_reason: "stop", message: { content: "xin chào" } }] });
  const calls = mock(t, ok(), ok());
  assert.equal(await PROVIDERS.gemini.ask(o), "xin chào");
  assert.equal(await PROVIDERS.openrouter.ask(o), "xin chào");
  assert.equal(calls[0].auth, "Bearer k");
  assert.equal(calls[0].body.reasoning_effort, "low");
  assert.match(calls[1].url, /^https:\/\/openrouter\.ai\//);
});

test("ChatGPT trả lời qua Responses API, bỏ qua phần suy luận", async (t) => {
  const calls = mock(t, reply(200, { status: "completed", output: [{ type: "reasoning" }, { type: "message", content: [{ type: "output_text", text: "chào" }] }] }));
  assert.equal(await PROVIDERS.openai.ask({ ...o, webSearch: true }), "chào");
  assert.equal(calls[0].body.store, false);
  assert.deepEqual(calls[0].body.tools, [{ type: "web_search" }]);
});

test("câu trả lời bị cắt thì báo lỗi thay vì dùng nửa chừng", async (t) => {
  mock(t, reply(200, { choices: [{ finish_reason: "length", message: { content: "<svg" } }] }), reply(200, { status: "incomplete", output: [] }));
  await assert.rejects(PROVIDERS.gemini.ask(o), code("too_long"));
  await assert.rejects(PROVIDERS.openai.ask(o), code("too_long"));
});

test("phân biệt sai khóa, hết tiền, sai model", async (t) => {
  mock(t,
    reply(400, [{ error: { code: 400, message: "Please pass a valid API key" } }]),
    reply(429, { error: { code: "insufficient_quota", message: "x" } }),
    reply(404, { error: { message: "x" } }),
    reply(200, { error: { code: 402, message: "x" } }));
  await assert.rejects(postJSON("u", "k", {}), code("bad_key"));
  await assert.rejects(postJSON("u", "k", {}), code("no_credit"));
  await assert.rejects(postJSON("u", "k", {}), code("bad_model"));
  await assert.rejects(postJSON("u", "k", {}), code("no_credit"));
});

test("chờ rồi thử lại khi gói miễn phí báo quá nhanh", async (t) => {
  const waits = [];
  const busy = (h) => reply(429, { error: { message: "slow down" } }, h);
  const calls = mock(t, busy({ "retry-after": "7" }), reply(200, { ok: 1 }), busy(), busy(), busy(), busy());
  const wait = async (ms) => { waits.push(ms); };
  assert.deepEqual(await postJSON("u", "k", {}, wait), { ok: 1 });
  assert.deepEqual(waits, [7000]);
  await assert.rejects(postJSON("u", "k", {}, wait), code("rate_limited"));
  assert.equal(calls.length, 6);
});
