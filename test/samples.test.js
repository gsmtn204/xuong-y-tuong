import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const window = {};
vm.runInNewContext(readFileSync(new URL("../public/samples.js", import.meta.url), "utf8"), { window });
const samples = window.XYT_SAMPLES;

test("mã bài mẫu không trùng và dùng được trong link", () => {
  assert.ok(samples.length >= 3);
  assert.equal(new Set(samples.map((g) => g._id)).size, samples.length);
  for (const g of samples) assert.match(g._id, /^[a-z0-9]+$/);
});
for (const g of samples) test(`bài mẫu đủ nội dung: ${g.tieu_de}`, () => {
  for (const k of ["tieu_de", "tom_tat", "doi_tuong", "_topic", "_age", "hoan_thien"]) assert.ok(g[k], k);
  for (const k of ["nguyen_lieu", "dung_cu", "cac_buoc", "an_toan", "bien_tau"]) assert.ok(g[k].length, k);
  assert.ok(["ve", "thu_cong"].includes(g._kind));
  assert.ok(["de", "trung_binh", "kho"].includes(g.do_kho));
  assert.equal(g.cac_buoc.reduce((a, s) => a + s.thoi_gian_phut, 0), g.thoi_gian_phut);
  g.cac_buoc.forEach((s, i) => assert.ok(g._stepSvg.includes(`data-step="${i + 1}"`), `thiếu hình bước ${i + 1}`));
  assert.ok(!g._svg.includes("data-only"), "ảnh thành phẩm không được có hình phụ");
  assert.doesNotMatch(g._stepSvg, /NaN|undefined|<script|<image/);
});
