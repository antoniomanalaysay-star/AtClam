/* Shared helpers for every AtClam page. */
window.App = (function () {
  const user = window.CURRENT_USER || null;

  function toast(message, type) {
    let stack = document.getElementById("toastStack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "toastStack";
      stack.className = "toast-stack";
      document.body.appendChild(stack);
    }
    const el = document.createElement("div");
    el.className = "toast " + (type || "");
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      setTimeout(function () { el.remove(); }, 220);
    }, 3800);
  }

  async function api(url, options) {
    options = options || {};
    const init = {
      method: options.method || "GET",
      headers: Object.assign({ Accept: "application/json" }, options.headers || {}),
      credentials: "same-origin",
    };
    if (options.body !== undefined) {
      if (options.body instanceof FormData) {
        init.body = options.body; // browser sets Content-Type boundary
      } else {
        init.headers["Content-Type"] = "application/json";
        init.body = JSON.stringify(options.body);
      }
    }
    let response;
    try {
      response = await fetch(url, init);
    } catch (error) {
      return { ok: false, status: 0, data: { error: "Network error: " + error.message } };
    }
    let data = null;
    try { data = await response.json(); } catch (error) { data = null; }
    if (data && typeof data === "object" && data.ok === false) {
      return { ok: false, status: response.status, data: data };
    }
    return { ok: response.ok, status: response.status, data: data || {} };
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied: " + text, "success");
    } catch (error) {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); toast("Copied: " + text, "success"); }
      catch (e) { toast("Could not copy.", "error"); }
      area.remove();
    }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    return parts.slice(0, 2).map(function (part) { return part[0].toUpperCase(); }).join("");
  }

  function openModal(config) {
    config = config || {};
    const backdrop = document.getElementById("modalBackdrop");
    if (!backdrop) return;
    const card = backdrop.querySelector(".modal-card");
    if (card) {
      card.classList.remove("modal-wide", "modal-xwide");
      if (config.size === "wide") card.classList.add("modal-wide");
      if (config.size === "xwide") card.classList.add("modal-xwide");
    }
    document.getElementById("modalTitle").textContent = config.title || "";
    const body = document.getElementById("modalBody");
    body.innerHTML = config.body || "";
    const actions = document.getElementById("modalActions");
    actions.innerHTML = "";
    (config.actions || []).forEach(function (action) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn " + (action.className || "btn-outline");
      button.textContent = action.label;
      if (action.id) button.id = action.id;
      button.addEventListener("click", function () {
        if (action.onClick) action.onClick(button);
        if (action.close !== false) closeModal();
      });
      actions.appendChild(button);
    });
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    const backdrop = document.getElementById("modalBackdrop");
    if (!backdrop) return;
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  function mountStream(img) {
    if (!img) return;
    const src = img.getAttribute("data-stream-src");
    if (src && !img.getAttribute("src")) img.src = src;
  }

  function showPage(name) {
    document.querySelectorAll("[data-page]").forEach(function (section) {
      section.hidden = section.getAttribute("data-page") !== name;
    });
    document.querySelectorAll("[data-page-target]").forEach(function (tile) {
      tile.classList.toggle("active", tile.getAttribute("data-page-target") === name);
    });
    const target = document.querySelector('[data-page="' + name + '"]');
    if (target) {
      target.querySelectorAll("img[data-stream-src]").forEach(mountStream);
    }
    const title = target ? target.getAttribute("data-page-title") : "";
    const titleEl = document.getElementById("topbarTitle");
    if (titleEl && title) titleEl.textContent = title;
    if (window.innerWidth < 860) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.addEventListener("DOMContentLoaded", function () {
    /* ---- lazy camera streams (only mount what is actually visible) ---- */
    document.querySelectorAll("img[data-stream-src]").forEach(function (img) {
      if (img.offsetParent !== null) mountStream(img);
    });

    /* ---- password visibility toggles ---- */
    document.querySelectorAll("[data-toggle-password]").forEach(function (button) {
      button.addEventListener("click", function () {
        const input = document.getElementById(button.getAttribute("data-password-target"));
        if (!input) return;
        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        button.classList.toggle("is-visible", !showing);
        button.setAttribute("aria-pressed", showing ? "false" : "true");
        button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
        button.setAttribute("title", showing ? "Show password" : "Hide password");
      });
    });

    /* ---- sidebar toggle ---- */
    const sideToggle = document.getElementById("sideToggle");
    if (sideToggle) {
      sideToggle.addEventListener("click", function () {
        document.body.classList.toggle(window.innerWidth <= 900 ? "sideon" : "sideoff");
      });
    }

    /* ---- account dropdown ---- */
    function closeDrops() {
      document.querySelectorAll(".drop.open").forEach(function (drop) {
        drop.classList.remove("open");
      });
      document.querySelectorAll("[data-drop]").forEach(function (button) {
        button.setAttribute("aria-expanded", "false");
      });
    }

    document.querySelectorAll("[data-drop]").forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.stopPropagation();
        const drop = button.nextElementSibling;
        const wasOpen = drop && drop.classList.contains("open");
        closeDrops();
        if (drop && !wasOpen) {
          drop.classList.add("open");
          button.setAttribute("aria-expanded", "true");
        }
      });
    });

    document.addEventListener("click", function (event) {
      const copy = event.target.closest("[data-copy]");
      if (copy) {
        event.preventDefault();
        copyText(copy.getAttribute("data-copy"));
      }
      const target = event.target.closest("[data-page-target]");
      if (target) {
        event.preventDefault();
        closeDrops();
        showPage(target.getAttribute("data-page-target"));
        if (window.innerWidth <= 900) document.body.classList.remove("sideon");
      }
      if (event.target.id === "modalClose" || event.target.id === "modalBackdrop") {
        closeModal();
      }
      if (!event.target.closest(".menu")) closeDrops();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeModal();
        closeDrops();
      }
    });
  });

  return {
    user: user,
    api: api,
    toast: toast,
    copyText: copyText,
    escapeHtml: escapeHtml,
    initials: initials,
    openModal: openModal,
    closeModal: closeModal,
    showPage: showPage,
    mountStream: mountStream,
  };
})();
