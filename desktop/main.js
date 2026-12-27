// Vỏ Windows cho Xưởng ý tưởng: mở trang trong public/ bằng cửa sổ riêng, không cần máy chủ.
import { app, BrowserWindow, dialog, Menu, net, protocol, shell } from "electron";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

// Nếu hỏng ngay lúc mở thì hiện lỗi, thay vì im lặng không có gì xảy ra.
const fail = (e) => {
  dialog.showErrorBox("Xưởng ý tưởng không mở được", `${e?.stack || e}\n\nWindows ${process.getSystemVersion()}, bản ${app.getVersion()}`);
  app.exit(1);
};
process.on("uncaughtException", fail);
process.on("unhandledRejection", fail);

// Địa chỉ cố định để dữ liệu đã lưu (localStorage) còn nguyên sau mỗi lần mở.
const ORIGIN = "app://xuong";
const FILES = { "/": "index.html", "/index.html": "index.html", "/ai.js": "ai.js", "/samples.js": "samples.js" };
const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; " +
  "font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://api.anthropic.com https://api.openai.com https://generativelanguage.googleapis.com https://openrouter.ai; " +
  "base-uri 'none'; form-action 'self'";

protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

const isOurs = (url) => url === ORIGIN || url.startsWith(ORIGIN + "/");
const openOutside = (url) => { if (url.startsWith("https://")) shell.openExternal(url); };
const windowOptions = {
  width: 1200,
  height: 860,
  minWidth: 360,
  minHeight: 500,
  title: "Xưởng ý tưởng",
  backgroundColor: "#ffc21a",
  webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
};

// Mọi cửa sổ, kể cả "Mở trong tab mới": link của app mở cửa sổ mới, link web mở bằng trình duyệt.
app.on("web-contents-created", (_e, wc) => {
  wc.setWindowOpenHandler(({ url }) => {
    if (isOurs(url)) return { action: "allow", overrideBrowserWindowOptions: windowOptions };
    openOutside(url);
    return { action: "deny" };
  });
  wc.on("will-navigate", (e) => {
    if (isOurs(e.url)) return;
    e.preventDefault();
    openOutside(e.url);
  });
  // Bấm chuột phải: sao chép, dán (cần để dán khóa API) và mở link trong cửa sổ mới.
  wc.on("context-menu", (_ev, p) => {
    const items = [];
    if (p.linkURL) items.push({ label: isOurs(p.linkURL) ? "Mở trong cửa sổ mới" : "Mở bằng trình duyệt", click: () => (isOurs(p.linkURL) ? openWindow(p.linkURL) : openOutside(p.linkURL)) });
    if (p.isEditable) items.push({ label: "Cắt", role: "cut" }, { label: "Sao chép", role: "copy" }, { label: "Dán", role: "paste" });
    else if (p.selectionText) items.push({ label: "Sao chép", role: "copy" });
    if (items.length) Menu.buildFromTemplate(items).popup();
  });
});

function openWindow(url = ORIGIN + "/") {
  new BrowserWindow(windowOptions).loadURL(url).catch(fail);
}

// Chỉ chạy một bản: mở lần hai thì đưa cửa sổ đang có ra trước.
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    const w = BrowserWindow.getAllWindows()[0];
    if (!w) return;
    if (w.isMinimized()) w.restore();
    w.focus();
  });
  app.on("window-all-closed", () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle("app", async (req) => {
      const { host, pathname } = new URL(req.url);
      const name = host === "xuong" && Object.hasOwn(FILES, pathname) ? FILES[pathname] : null;
      if (!name) return new Response("Không tìm thấy", { status: 404 });
      const res = await net.fetch(pathToFileURL(join(import.meta.dirname, "public", name)).href);
      return new Response(res.body, {
        headers: {
          "content-type": name.endsWith(".js") ? "text/javascript; charset=utf-8" : "text/html; charset=utf-8",
          "content-security-policy": CSP,
          "x-content-type-options": "nosniff",
        },
      });
    });
    openWindow();
  });
}
