document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("toggleCopy");
  const discordToggle = document.getElementById("toggleDiscord");
  const webhookInput = document.getElementById("webhookUrl");
  const saveButton = document.getElementById("saveWebhook");
  const saveStatus = document.getElementById("saveStatus");

  chrome.storage.sync.get(["enabled", "discordEnabled", "discordWebhookUrl"], (data) => {
    toggle.checked = data.enabled !== false;
    discordToggle.checked = data.discordEnabled === true;
    webhookInput.value = data.discordWebhookUrl || "";
  });

  toggle.addEventListener("change", () => {
    chrome.storage.sync.set({ enabled: toggle.checked });
  });

  discordToggle.addEventListener("change", () => {
    chrome.storage.sync.set({ discordEnabled: discordToggle.checked });
  });

  saveButton.addEventListener("click", () => {
    chrome.storage.sync.set({ discordWebhookUrl: webhookInput.value.trim() }, () => {
      saveStatus.innerText = "保存しました";
      setTimeout(() => { saveStatus.innerText = ""; }, 2000);
    });
  });
});
