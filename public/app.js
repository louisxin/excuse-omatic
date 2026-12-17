const excuseEl = document.querySelector("#excuse");
const button = document.querySelector("#generate");
const versionEl = document.querySelector("#version");

async function generate() {
  excuseEl.dataset.state = "loading";
  excuseEl.textContent = "正在加载借口…";
  try {
    const res = await fetch("/api/excuse", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    excuseEl.textContent = data.excuse;
    excuseEl.dataset.state = "ok";
  } catch (err) {
    excuseEl.textContent = `连借口服务都请假了：${err.message}`;
    excuseEl.dataset.state = "error";
  }
}

async function showVersion() {
  try {
    const res = await fetch("/api/version", { cache: "no-store" });
    const data = await res.json();
    versionEl.textContent = String(data.version).slice(0, 7);
    versionEl.title = data.version;
  } catch {
    versionEl.textContent = "unknown";
  }
}

button.addEventListener("click", generate);
generate();
showVersion();
