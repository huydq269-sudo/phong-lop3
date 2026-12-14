/* Cấu hình tích hợp ngoài cho bộ web Lớp 3 V2 */
window.APP_CONFIG = {
  TELEGRAM_WEBHOOK_URL: ""
};

window.sendReport = async function sendReport(payload) {
  const url = String(window.APP_CONFIG?.TELEGRAM_WEBHOOK_URL || "").trim();
  if (!url) {
    return { skipped: true, reason: "TELEGRAM_WEBHOOK_URL trống" };
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload || {})
    });
    return { ok: res.ok, status: res.status };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : String(err) };
  }
};
