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

  webhookInput.addEventListener("change", () => {
    const url = webhookInput.value.trim();
    if (url && !/^https:\/\/(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\//.test(url)) {
      status.textContent = "⚠️ Discord Webhookの形式ではありません";
      status.style.color = "#c0392b";
      return;
    }
    chrome.storage.sync.set({ discordWebhook: url }, () => {
      status.textContent = "✅ 保存しました";
      status.style.color = "#27ae60";
      setTimeout(() => { status.textContent = ""; }, 1500);
    });
  });
});
