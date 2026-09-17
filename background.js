const DEFAULT_SITE_SETTINGS = { "discord.com": true };

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copySelectedText",
    title: "選択範囲をコピー",
    contexts: ["selection"]
  });

  // サイト個別設定の初期値を投入（既存設定は上書きしない）
  chrome.storage.sync.get("siteSettings", (data) => {
    const merged = Object.assign({}, DEFAULT_SITE_SETTINGS, data.siteSettings || {});
    chrome.storage.sync.set({ siteSettings: merged });
  });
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
      }
    });
  }
});