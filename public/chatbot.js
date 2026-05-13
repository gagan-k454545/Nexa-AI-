// public/chatbot.js
(function () {
  if (window.__NEXA_CHATBOT_LOADED) return;
  window.__NEXA_CHATBOT_LOADED = true;

  var conf = null;
  try {
    // read the last config pushed by embed snippet
    conf = (window.NEXA_CHATBOT && window.NEXA_CHATBOT.pop && window.NEXA_CHATBOT.pop()) || (window.NEXA_CHATBOT && window.NEXA_CHATBOT[0]) || {};
  } catch (e) {
    conf = {};
  }
  var appId = conf.appId || "unknown";

  function createIcon() {
    if (document.getElementById("nexa-chatbot-btn")) return;
    var btn = document.createElement("div");
    btn.id = "nexa-chatbot-btn";
    btn.style.position = "fixed";
    btn.style.right = "20px";
    btn.style.bottom = "20px";
    btn.style.width = "64px";
    btn.style.height = "64px";
    btn.style.borderRadius = "50%";
    btn.style.boxShadow = "0 6px 20px rgba(0,0,0,0.3)";
    btn.style.cursor = "pointer";
    btn.style.zIndex = 999999;
    btn.style.background = "linear-gradient(90deg,#6c5ce7,#00b4d8)";
    btn.title = "Open Chat";
    btn.innerHTML = '<svg viewBox="0 0 24 24" style="width:36px;height:36px;margin:14px;"><path fill="#fff" d="M12 3C7 3 3 6.8 3 11c0 1.9.8 3.6 2.2 4.9L5 21l5-2.6c.9.2 1.9.4 2.9.4 5 0 9-3.8 9-8.9S17 3 12 3z"/></svg>';

    btn.addEventListener("click", function () {
      openChatWindow();
    });
    document.body.appendChild(btn);
  }
s
  function openChatWindow() {
    var w = 420,
      h = 640;
    var left = window.screenX + window.innerWidth - w - 30;
    var top = window.screenY + window.innerHeight - h - 30;
    // popup opens embedded-chat route on your domain — adjust domain in production
    var url = (location.origin ? location.origin : "") + "/embedded-chat?appId=" + encodeURIComponent(appId);
    window.open(url, "NexaChat_" + appId, "width=" + w + ",height=" + h + ",left=" + left + ",top=" + top + ",resizable=yes");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createIcon);
  } else {
    createIcon();
  }
})();
