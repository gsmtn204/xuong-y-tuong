// API Claude giả: trả lời dạng SSE giống API thật, không tốn tiền.
import { createServer } from "node:http";

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
  [1, 2].map((k) => `<g data-step="${k}"><circle cx="${k * 100}" cy="150" r="40" fill="#d7263d"/></g>`).join("") + "</svg>";
const idea = (i) => ({ tieu_de: "Ý tưởng " + i, mo_ta_ngan: "Mô tả", chat_lieu: ["giấy"], do_kho: "de", thoi_gian_phut: 30, doi_tuong: "Mọi độ tuổi", diem_khac_biet: "khác", nguon_url: "" });
const GUIDE = { tieu_de: "Ý tưởng 1", tom_tat: "Tóm tắt", do_kho: "de", thoi_gian_phut: 30, nguyen_lieu: [{ ten: "Giấy", so_luong: "1 tờ" }], dung_cu: ["Kéo"], cac_buoc: [{ tieu_de: "Phác thảo", chi_tiet: "Vẽ" }, { tieu_de: "Tô màu", chi_tiet: "Tô" }] };

export function answer(prompt) {
  if (prompt.includes('{"y_tuong"')) return "```json\n" + JSON.stringify({ y_tuong: [1, 2, 3, 4, 5, 6].map(idea) }) + "\n```";
  if (prompt.includes('"cac_buoc"')) return JSON.stringify(GUIDE);
  return SVG;
}
export function sse(text, stop = "end_turn") {
  const ev = (type, d) => `event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`;
  return ev("message_start", { message: { id: "msg_1", type: "message", role: "assistant", model: "fake", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } }) +
    ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } }) +
    ev("content_block_delta", { index: 0, delta: { type: "text_delta", text } }) +
    ev("content_block_stop", { index: 0 }) +
    ev("message_delta", { delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 5 } }) +
    ev("message_stop", {});
}
/** respond(body, soLan) trả về {status, json} để giả lỗi, hoặc chuỗi SSE. */
export async function fakeClaude(respond = (b) => sse(answer(b.messages[0].content))) {
  const calls = [];
  const srv = createServer(async (req, res) => {
    let s = "";
    for await (const c of req) s += c;
    const body = JSON.parse(s);
    calls.push({ body, headers: req.headers });
    const r = respond(body, calls.length);
    if (typeof r === "string") res.writeHead(200, { "content-type": "text/event-stream" }).end(r);
    else res.writeHead(r.status, { "content-type": "application/json", "x-should-retry": "false" }).end(JSON.stringify(r.json));
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  return { url: "http://127.0.0.1:" + srv.address().port, calls, close: () => srv.close() };
}
