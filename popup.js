const WEBHOOK_PATTERN = /^https:\/\/(.*\.)?discord(app)?\.com\/api\/webhooks\//;

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("toggleCopy");
  const discordToggle = document.getElementById("toggleDiscord");
  const webhookInput = document.getElementById("discordWebhook");
  const status = document.getElementById("status");

  chrome.storage.sync.get(["enabled", "discordEnabled", "discordWebhook"], (data) => {
    toggle.checked = data.enabled !== false;
    discordToggle.checked = data.discordEnabled === true;
    webhookInput.value = data.discordWebhook || "";
  });

  toggle.addEventListener("change", () => {
    chrome.storage.sync.set({ enabled: toggle.checked });
  });

  discordToggle.addEventListener("change", () => {
    chrome.storage.sync.set({ discordEnabled: discordToggle.checked });
  });

  let saveTimer = null;
  webhookInput.addEventListener("input", () => {
    const url = webhookInput.value.trim();

    if (url && !WEBHOOK_PATTERN.test(url)) {
      status.style.color = "#e53935";
      status.textContent = "⚠️ 有効なDiscord Webhook URLを入力してください。";
    } else {
      status.style.color = "#4CAF50";
      status.textContent = "";
    }

    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      chrome.storage.sync.set({ discordWebhook: url }, () => {
        if (url && WEBHOOK_PATTERN.test(url)) {
          status.style.color = "#4CAF50";
          status.textContent = "✅ 保存しました";
          setTimeout(() => { status.textContent = ""; }, 1500);
        }
      });
    }, 400);
  });
});
