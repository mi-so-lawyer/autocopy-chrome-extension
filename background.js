const WEBHOOK_PATTERN = /^https:\/\/(.*\.)?discord(app)?\.com\/api\/webhooks\//;
const DISCORD_MAX_LENGTH = 2000;

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copySelectedText",
    title: "選択範囲をコピー",
    contexts: ["selection"]
  });
});

// Forward copied text to a configured Discord webhook.
// Routing the request through the service worker avoids cross-origin
// restrictions that a content script would hit.
function sendToDiscord(text) {
  if (!text) return Promise.resolve(false);

  return new Promise((resolve) => {
    chrome.storage.sync.get(["discordEnabled", "discordWebhook"], (data) => {
      if (data.discordEnabled !== true) return resolve(false);

      const url = (data.discordWebhook || "").trim();
      if (!url || !WEBHOOK_PATTERN.test(url)) return resolve(false);

      let content = text;
      if (content.length > DISCORD_MAX_LENGTH) {
        content = content.slice(0, DISCORD_MAX_LENGTH - 1) + "…";
      }

      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      })
        .then((res) => resolve(res.ok))
        .catch((err) => {
          console.error("Discord webhook send failed:", err);
          resolve(false);
        });
    });
  });
}

// Messages from the content script when text is auto-copied.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === "copiedText") {
    sendToDiscord(message.text).then((sent) => sendResponse({ sent }));
    return true; // keep the message channel open for the async response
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
