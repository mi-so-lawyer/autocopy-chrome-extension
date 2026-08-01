chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copySelectedText",
    title: "選択範囲をコピー",
    contexts: ["selection"]
  });
});

function sendToDiscord(text) {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["discordEnabled", "discordWebhookUrl"], (data) => {
      if (data.discordEnabled !== true || !data.discordWebhookUrl) {
        resolve(false);
        return;
      }
      // Discordのメッセージ上限は2000文字
      fetch(data.discordWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text.slice(0, 2000) })
      })
        .then((res) => resolve(res.ok))
        .catch(() => resolve(false));
    });
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "sendToDiscord" && message.text) {
    sendToDiscord(message.text).then((sent) => sendResponse({ sent }));
    return true;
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
      if (selection) {
        sendToDiscord(selection);
      }
    });
  }
});
