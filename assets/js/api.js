(() => {
  const cfg = window.ZERO_CONFIG || {};
  async function call(action, payload={}) {
    if (!cfg.API_URL || cfg.API_URL.includes("YOUR_APPS_SCRIPT")) {
      throw new Error("請先在 config.js 設定 Google Apps Script API URL。");
    }
    const response = await fetch(cfg.API_URL, {
      method: "POST",
      headers: {"Content-Type":"text/plain;charset=utf-8"},
      body: JSON.stringify({action, ...payload})
    });
    const raw = await response.text();
    let data;
    try { data = JSON.parse(raw); } catch { throw new Error("API 回應不是有效 JSON，請檢查 Apps Script 部署設定。"); }
    if (!data.ok) throw new Error(data.error || "操作失敗");
    return data.data;
  }
  window.ZERO_API = {call};
})();
