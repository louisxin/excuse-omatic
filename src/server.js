// 零依赖后端 API：只监听 127.0.0.1:3000，由 Nginx 反向代理暴露 /api/
import http from "node:http";
import { excuses, getExcuse } from "./excuse.js";

const PORT = Number(process.env.PORT ?? 3000);
const VERSION = process.env.APP_VERSION ?? "dev";

function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");

  // 健康检查：给发布流水线和 systemd/负载均衡用
  if (url.pathname === "/api/health") {
    return sendJson(res, 200, { ok: true });
  }

  // 版本号：由 systemd 通过 .env 注入，用于确认"线上跑的是哪一次提交"
  if (url.pathname === "/api/version") {
    return sendJson(res, 200, { version: VERSION, excuses: excuses.length });
  }

  // 随机（或按 ?index=N）返回一条借口
  if (url.pathname === "/api/excuse") {
    const raw = url.searchParams.get("index");
    const index = raw === null ? Math.floor(Math.random() * excuses.length) : Number(raw);
    return sendJson(res, 200, { index, excuse: getExcuse(index) });
  }

  return sendJson(res, 404, { error: "not found" });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`excuse-omatic api listening on http://127.0.0.1:${PORT} (version=${VERSION})`);
});
