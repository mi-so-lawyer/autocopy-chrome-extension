chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copySelectedText",
    title: "選択範囲をコピー",
    contexts: ["selection"]
  });
});

// Forward copied text to a configured Discord webhook.
function sendToDiscord(text) {
  if (!text) return;

  chrome.storage.sync.get(["discordEnabled", "discordWebhook"], (data) => {
    if (data.discordEnabled !== true) return;

    const webhook = (data.discordWebhook || "").trim();
    if (!webhook) return;

    // Discord rejects empty content and caps messages at 2000 characters.
    const content = text.length > 2000 ? text.slice(0, 1997) + "..." : text;

    fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content })
    }).catch((err) => {
      console.error("Discord送信に失敗しました:", err);
    });
  });
}

// Messages from the content script after an auto-copy.
chrome.runtime.onMessage.addListener((message) => {
  if (message && message.type === "copiedText") {
    sendToDiscord(message.text);
  }
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "copySelectedText") {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const selection = window.getSelection().toString();
        if (selection) {
          navigator.clipboard.writeText(selection).then(() => {
            const notification = document.createElement("div");
            notification.innerText = "✅ コピーしました";
            notification.style.position = "fixed";
            notification.style.bottom = "20px";
            notification.style.right = "20px";
            notification.style.background = "#333";
            notification.style.color = "#fff";
            notification.style.padding = "10px 20px";
            notification.style.borderRadius = "10px";
            notification.style.zIndex = 9999;
            document.body.appendChild(notification);
            setTimeout(() => notification.remove(), 2000);
          });
        }
        return selection;
      }
    }).then((results) => {
      const selection = results && results[0] && results[0].result;
      if (selection) sendToDiscord(selection);
    });
  }
});
