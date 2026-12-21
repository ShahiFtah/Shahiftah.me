/*
  Spør Shahi – en liten chat-widget nederst i hjørnet.
  Åpner AI-assistenten (github.com/ShahiFtah/spor-shahi) i et panel.
  Assistenten lastes først når noen åpner panelet, så forsiden er like rask.
  Følger sidens farger, fonter, mørk modus og prefers-reduced-motion.
*/
(function () {
  "use strict";

  var APP_URL = "https://spor-shahi.streamlit.app";

  var english = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;
  var text = english
    ? {
        launch: "Ask about me",
        title: "Ask Shahi",
        sub: "AI assistant",
        close: "Close",
        reset: "New chat",
        loading: "Starting the assistant … The first time can take up to a minute.",
        frame: "AI assistant that answers questions about Shahi",
      }
    : {
        launch: "Spør om meg",
        title: "Spør Shahi",
        sub: "AI-assistent",
        close: "Lukk",
        reset: "Ny samtale",
        loading: "Starter assistenten … Første gang kan det ta opptil et minutt.",
        frame: "AI-assistent som svarer på spørsmål om Shahi",
      };

  var css =
    ".ss-launch{position:fixed;right:20px;bottom:20px;z-index:60;display:inline-flex;align-items:center;gap:9px;" +
    "padding:10px 16px 10px 14px;border:0;border-radius:999px;background:var(--ink);color:var(--bg);" +
    "font:500 14px/1 var(--font);cursor:pointer;box-shadow:0 2px 6px rgba(20,30,40,.08),0 12px 30px -10px rgba(20,30,40,.35);" +
    "transition:transform .2s ease,opacity .2s ease}" +
    ".ss-launch:hover{transform:translateY(-1px)}" +
    ".ss-launch[aria-expanded=true]{opacity:0;pointer-events:none}" +
    ".ss-panel{margin:0;padding:0;position:fixed;right:20px;bottom:20px;z-index:61;display:flex;flex-direction:column;" +
    "width:min(400px,calc(100vw - 32px));height:min(620px,calc(100vh - 40px));background:var(--bg);color:var(--ink);" +
    "border:1px solid var(--hair);border-radius:16px;overflow:hidden;" +
    "box-shadow:0 2px 6px rgba(20,30,40,.08),0 30px 80px -20px rgba(20,30,40,.35);" +
    "transform-origin:bottom right;transition:transform .22s ease,opacity .22s ease}" +
    ".ss-panel[hidden]{display:flex;visibility:hidden;opacity:0;transform:translateY(8px) scale(.98);pointer-events:none}" +
    ".ss-head{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 18px;border-bottom:1px solid var(--hair)}" +
    ".ss-head h2{margin:0;padding:0;font:500 15px/1.2 var(--display);letter-spacing:-.01em}" +
    ".ss-head p{margin:2px 0 0;padding:0;font:400 11px/1.2 var(--mono);color:var(--mute)}" +
    ".ss-reset{margin-left:auto;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border:0;" +
    "border-radius:8px;background:transparent;color:var(--mute);font:400 12px/1 var(--mono);cursor:pointer}" +
    ".ss-reset svg{width:14px;height:14px}" +
    ".ss-reset:hover{color:var(--ink);background:var(--hair)}" +
    ".ss-reset[hidden]{display:none}" +
    ".ss-close{width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--mute);" +
    "font:400 20px/1 var(--font);cursor:pointer}" +
    ".ss-close:hover{color:var(--ink);background:var(--hair)}" +
    ".ss-body{position:relative;flex:1}" +
    ".ss-body iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:var(--bg)}" +
    ".ss-wait{position:absolute;inset:0;display:grid;place-items:center;padding:32px;text-align:center;" +
    "font:400 13px/1.5 var(--font);color:var(--mute)}" +
    "@media (max-width:560px){.ss-launch{right:14px;bottom:14px}" +
    ".ss-panel{right:8px;left:8px;bottom:8px;width:auto;height:calc(100dvh - 16px)}}" +
    "@media (prefers-reduced-motion:reduce){.ss-launch,.ss-panel{transition:none}.ss-launch:hover{transform:none}}" +
    "@media print{.ss-launch,.ss-panel{display:none!important}}";

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "text") node.textContent = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { node.appendChild(child); });
    return node;
  }

  function isDark() {
    var forced = document.documentElement.getAttribute("data-theme");
    if (forced) return forced === "dark";
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function appSrc() {
    return APP_URL + "/?embed=true&widget=1&lang=" + (english ? "en" : "no") +
      "&embed_options=" + (isDark() ? "dark_theme" : "light_theme");
  }

  function init() {
    document.head.appendChild(el("style", { text: css }));

    var launch = el("button", {
      type: "button", class: "ss-launch", "aria-expanded": "false", "aria-controls": "ss-panel",
    }, [el("span", { class: "dot", "aria-hidden": "true" }), el("span", { text: text.launch })]);

    var close = el("button", { type: "button", class: "ss-close", "aria-label": text.close, text: "×" });

    // «Ny samtale»: laster boten på nytt, som gir en tom samtale.
    var reset = el("button", { type: "button", class: "ss-reset", title: text.reset, hidden: "" });
    reset.innerHTML =
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9"/><path d="M2.5 2.5v3h3"/></svg>';
    reset.appendChild(el("span", { text: text.reset }));
    var body = el("div", { class: "ss-body" });
    var panel = el("div", {
      id: "ss-panel", class: "ss-panel", role: "dialog", "aria-labelledby": "ss-title", hidden: "",
    }, [
      el("div", { class: "ss-head" }, [
        el("div", {}, [el("h2", { id: "ss-title", text: text.title }), el("p", { text: text.sub })]),
        reset,
        close,
      ]),
      body,
    ]);

    var frame = null;
    function loadApp() {
      body.textContent = "";
      var wait = el("p", { class: "ss-wait", text: text.loading });
      frame = el("iframe", { src: appSrc(), title: text.frame, allow: "clipboard-write" });
      frame.addEventListener("load", function () { wait.remove(); });
      body.appendChild(wait);
      body.appendChild(frame);
      reset.hidden = false;
    }
    function open() {
      if (!frame) loadApp();
      panel.hidden = false;
      launch.setAttribute("aria-expanded", "true");
      close.focus();
    }
    function hide() {
      panel.hidden = true;
      launch.setAttribute("aria-expanded", "false");
      launch.focus();
    }

    launch.addEventListener("click", open);
    // «Prøv den nå» i prosjektlista åpner det samme panelet. Uten JS går lenken til appen.
    document.querySelectorAll("[data-spor-shahi]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        open();
      });
    });
    close.addEventListener("click", hide);
    reset.addEventListener("click", function () {
      loadApp();
      reset.focus();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) hide();
    });

    document.body.appendChild(panel);
    document.body.appendChild(launch);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
