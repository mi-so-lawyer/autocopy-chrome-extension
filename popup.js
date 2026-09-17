const DEFAULT_SITE_SETTINGS = { "discord.com": true };

function getRegistrableHost(hostname) {
  // "www.example.com" -> "example.com"、"discord.com" -> "discord.com"
  const parts = hostname.split(".");
  if (parts.length <= 2) return hostname;
  return parts.slice(-2).join(".");
}

function isEnabledForHost(hostname, enabled, siteSettings) {
  const parts = hostname.split(".");
  for (let i = 0; i < parts.length - 1; i++) {
    const candidate = parts.slice(i).join(".");
    if (Object.prototype.hasOwnProperty.call(siteSettings, candidate)) {
      return siteSettings[candidate] !== false;
    }
  }
  return enabled !== false;
}

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("toggleCopy");
  const toggleSite = document.getElementById("toggleSite");
  const currentHostEl = document.getElementById("currentHost");
  const siteListEl = document.getElementById("siteList");

  let currentHost = null;
  let state = { enabled: true, siteSettings: Object.assign({}, DEFAULT_SITE_SETTINGS) };

  function renderSiteList() {
    siteListEl.innerHTML = "";
    const hosts = Object.keys(state.siteSettings).sort();
    if (hosts.length === 0) {
      const li = document.createElement("li");
      li.textContent = "（なし）";
      siteListEl.appendChild(li);
      return;
    }
    hosts.forEach((host) => {
      const li = document.createElement("li");
      const hostEl = document.createElement("span");
      hostEl.className = "host";
      hostEl.textContent = host;
      const stateEl = document.createElement("span");
      stateEl.className = "state";
      stateEl.textContent = state.siteSettings[host] !== false ? "ON" : "OFF";
      const removeBtn = document.createElement("button");
      removeBtn.textContent = "削除";
      removeBtn.addEventListener("click", () => {
        delete state.siteSettings[host];
        save();
      });
      li.appendChild(hostEl);
      li.appendChild(stateEl);
      li.appendChild(removeBtn);
      siteListEl.appendChild(li);
    });
  }

  function render() {
    toggle.checked = state.enabled !== false;
    if (currentHost) {
      currentHostEl.textContent = currentHost;
      toggleSite.disabled = false;
      toggleSite.checked = isEnabledForHost(currentHost, state.enabled, state.siteSettings);
    } else {
      currentHostEl.textContent = "（対象外のページ）";
      toggleSite.disabled = true;
      toggleSite.checked = false;
    }
    renderSiteList();
  }

  function save() {
    chrome.storage.sync.set({ enabled: state.enabled, siteSettings: state.siteSettings }, render);
  }

  chrome.storage.sync.get(["enabled", "siteSettings"], (data) => {
    state.enabled = data.enabled !== false;
    state.siteSettings = Object.assign({}, DEFAULT_SITE_SETTINGS, data.siteSettings || {});

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const url = tabs && tabs[0] && tabs[0].url;
      try {
        const parsed = new URL(url);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
          currentHost = getRegistrableHost(parsed.hostname);
        }
      } catch (e) {
        currentHost = null;
      }
      render();
    });
  });

  toggle.addEventListener("change", () => {
    state.enabled = toggle.checked;
    save();
  });

  toggleSite.addEventListener("change", () => {
    if (!currentHost) return;
    state.siteSettings[currentHost] = toggleSite.checked;
    save();
  });
});
