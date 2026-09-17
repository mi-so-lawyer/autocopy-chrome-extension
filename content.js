const DEFAULT_SITE_SETTINGS = { "discord.com": true };

// hostname に対する有効/無効を判定する。
// 優先順位: サイト個別設定（親ドメイン含む） > 全体設定（enabled）
function isEnabledForHost(hostname, data) {
  const siteSettings = Object.assign({}, DEFAULT_SITE_SETTINGS, data.siteSettings || {});
  const parts = hostname.split(".");
  for (let i = 0; i < parts.length - 1; i++) {
    const candidate = parts.slice(i).join(".");
    if (Object.prototype.hasOwnProperty.call(siteSettings, candidate)) {
      return siteSettings[candidate] !== false;
    }
  }
  return data.enabled !== false;
}

function showCopyPopup() {
  const selection = window.getSelection();
  if (!selection.rangeCount) return;

  const selectedText = selection.toString().trim();
  if (!selectedText || isInsideEditable(selection)) return;

  chrome.storage.sync.get(["enabled", "siteSettings"], (data) => {
    if (!isEnabledForHost(location.hostname, data)) return;

    navigator.clipboard.writeText(selectedText).then(() => {
      const notification = document.createElement("div");
      notification.innerText = "✅ コピーしました";
      notification.style.position = "fixed";
      notification.style.bottom = "20px";
      notification.style.right = "20px";
      notification.style.background = "#4CAF50";
      notification.style.color = "#fff";
      notification.style.padding = "10px 20px";
      notification.style.borderRadius = "10px";
      notification.style.zIndex = 2147483647;
      notification.style.boxShadow = "0 2px 6px rgba(0,0,0,0.2)";
      notification.style.fontFamily = "sans-serif";
      notification.style.fontSize = "14px";
      notification.style.pointerEvents = "none";
      document.body.appendChild(notification);
      setTimeout(() => notification.remove(), 2000);
    });
  });
}

function isInsideEditable(selection) {
  const range = selection.getRangeAt(0);
  let node = range.commonAncestorContainer;
  while (node) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tagName = node.tagName || "";
      if (node.isContentEditable || tagName === "INPUT" || tagName === "TEXTAREA") {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

document.addEventListener("mouseup", () => {
  setTimeout(showCopyPopup, 100);
});
