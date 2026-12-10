(() => {
  "use strict";

  const STORAGE_KEY = "loreweave_adena_session";
  const listeners = new Set();

  const walletState = {
    connected: false,
    address: "",
    chainId: "",
    busy: false
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shortenAddress(addr) {
    const s = String(addr || "");
    if (s.length <= 16) return s;
    return `${s.slice(0, 8)}…${s.slice(-5)}`;
  }

  function emitChange() {
    renderNavWidget();
    listeners.forEach((fn) => {
      try {
        fn({ ...walletState });
      } catch (err) {
        console.error("Wallet listener error:", err);
      }
    });
  }

  function saveSession() {
    try {
      if (walletState.connected && walletState.address) {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            connected: true,
            address: walletState.address,
            chainId: walletState.chainId
          })
        );
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch (_) {}
  }

  function loadSession() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  // =========================================================================
  // Neo-Brutalist Toast & Adena Install Modal
  // =========================================================================
  let toastTimer = null;

  function ensureToastContainer() {
    let el = document.getElementById("lw-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "lw-toast";
      el.className = "lw-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(title, detail = "", tone = "info", durationMs = 4500, link = null) {
    const el = ensureToastContainer();
    el.className = `lw-toast open tone-${tone}`;
    el.innerHTML = `
      <div class="lw-toast-head">
        <span class="mono lw-toast-title">${escapeHtml(title)}</span>
        <button type="button" class="lw-toast-close" aria-label="Dismiss">&times;</button>
      </div>
      ${detail ? `<div class="sm lw-toast-detail">${escapeHtml(detail)}</div>` : ""}
      ${
        link && link.href && link.label
          ? `<a class="lw-toast-link" href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`
          : ""
      }
    `;
    const closeBtn = el.querySelector(".lw-toast-close");
    if (closeBtn) closeBtn.onclick = () => el.classList.remove("open");

    if (toastTimer) clearTimeout(toastTimer);
    if (durationMs > 0) {
      toastTimer = setTimeout(() => el.classList.remove("open"), durationMs);
    }
  }

  function showInstallModal(fallbackUrl) {
    let backdrop = document.getElementById("lw-adena-modal");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "lw-adena-modal";
      backdrop.className = "lw-modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-labelledby", "lw-adena-modal-title");
      document.body.appendChild(backdrop);

      backdrop.addEventListener("click", (ev) => {
        if (ev.target === backdrop) backdrop.classList.remove("open");
      });
      document.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape" && backdrop.classList.contains("open")) {
          backdrop.classList.remove("open");
        }
      });
    }

    backdrop.innerHTML = `
      <div class="frame lw-modal-box">
        <div class="lw-modal-head">
          <span class="chip canon">ADENA WALLET</span>
          <button type="button" class="chip lw-modal-close" aria-label="Close" style="cursor:pointer">close</button>
        </div>
        <h3 id="lw-adena-modal-title">Adena Wallet not detected.</h3>
        <p class="sm">Install the Adena browser extension for Gno.land to sign votes, edits, and lore directly inside Loreweave — or use the gnoweb fallback link below.</p>
        <div class="row">
          <a class="btn red" href="https://adena.app" target="_blank" rel="noopener">Install Adena &rarr;</a>
          ${
            fallbackUrl
              ? `<a class="btn" href="${escapeHtml(fallbackUrl)}" target="_blank" rel="noopener">Sign on gnoweb</a>`
              : ""
          }
        </div>
      </div>
    `;

    const closeBtn = backdrop.querySelector(".lw-modal-close");
    if (closeBtn) closeBtn.onclick = () => backdrop.classList.remove("open");
    backdrop.classList.add("open");
  }

  // =========================================================================
  // Adena Wallet Connection & Contract Calls
  // =========================================================================
  function hasAdena() {
    return typeof window !== "undefined" && typeof window.adena !== "undefined" && window.adena !== null;
  }

  function bindAdenaEvents() {
    if (!hasAdena() || typeof window.adena.On !== "function") return;
    if (window.adena.__lwBound) return;
    window.adena.__lwBound = true;

    try {
      window.adena.On("changedAccount", async (newAddr) => {
        if (typeof newAddr === "string" && newAddr) {
          walletState.address = newAddr;
          walletState.connected = true;
          saveSession();
          showToast("Account switched", shortenAddress(newAddr), "info", 3000);
          emitChange();
        } else {
          await refreshAccount(true);
        }
      });
    } catch (_) {}

    try {
      window.adena.On("changedNetwork", async (newChain) => {
        if (typeof newChain === "string" && newChain) {
          walletState.chainId = newChain;
          saveSession();
          showToast("Network switched", newChain, "info", 3000);
          emitChange();
        } else {
          await refreshAccount(true);
        }
      });
    } catch (_) {}
  }

  async function refreshAccount(silent = false) {
    if (!hasAdena()) return false;
    try {
      const res = await window.adena.GetAccount();
      const data = res && res.data ? res.data : res;
      const addr = data && data.address ? String(data.address) : "";
      const chainId = data && data.chainId ? String(data.chainId) : "";
      if (addr) {
        walletState.connected = true;
        walletState.address = addr;
        walletState.chainId = chainId;
        saveSession();
        bindAdenaEvents();
        emitChange();
        return true;
      }
    } catch (err) {
      if (!silent) console.warn("GetAccount failed:", err);
    }
    return false;
  }

  async function connectWallet(fallbackUrl = "") {
    if (!hasAdena()) {
      showInstallModal(fallbackUrl);
      return false;
    }

    if (walletState.busy) return false;
    walletState.busy = true;
    emitChange();

    try {
      const est = await window.adena.AddEstablish("Loreweave");
      // Adena returns code 0 (success) or 4001 (already connected)
      const ok = !est || est.code === 0 || est.code === 4001 || est.status === "success";
      if (!ok) {
        const msg = (est && (est.message || est.type)) || "Connection rejected in Adena.";
        showToast("Wallet not connected", msg, "error");
        return false;
      }

      const loaded = await refreshAccount(false);
      if (!loaded) {
        showToast("Account unavailable", "Unlock Adena Wallet and try again.", "error");
        return false;
      }

      showToast("Adena connected", `${shortenAddress(walletState.address)}${walletState.chainId ? ` · ${walletState.chainId}` : ""}`, "success", 3200);
      return true;
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      showToast("Connection failed", msg, "error");
      return false;
    } finally {
      walletState.busy = false;
      emitChange();
    }
  }

  function disconnectWallet() {
    walletState.connected = false;
    walletState.address = "";
    walletState.chainId = "";
    saveSession();
    showToast("Wallet disconnected", "Session cleared locally.", "info", 2600);
    emitChange();
  }

  function extractTxError(res) {
    if (!res) return "No response returned by Adena.";
    if (res.status === "success" || res.code === 0) {
      const deliver = res.data && (res.data.deliver_tx || res.data.check_tx);
      if (deliver && deliver.ResponseBase && deliver.ResponseBase.Error) {
        const e = deliver.ResponseBase.Error;
        return typeof e === "string" ? e : JSON.stringify(e);
      }
      if (res.data && res.data.log && /panic|error/i.test(res.data.log) && res.data.code && res.data.code !== 0) {
        return res.data.log;
      }
      return null;
    }
    return res.message || (res.data && res.data.message) || res.type || "Transaction rejected or failed.";
  }

  async function callRealm(pkgPath, func, args = [], memo = "Loreweave", fallbackUrl = "") {
    if (!hasAdena()) {
      showInstallModal(fallbackUrl);
      return { ok: false, error: "Adena Wallet not installed" };
    }

    if (!walletState.connected || !walletState.address) {
      const connected = await connectWallet(fallbackUrl);
      if (!connected) return { ok: false, error: "Wallet not connected" };
    }

    if (walletState.busy) {
      showToast("Transaction in progress", "Finish the pending Adena prompt first.", "info");
      return { ok: false, error: "Busy" };
    }

    walletState.busy = true;
    emitChange();
    showToast(`Signing ${func}…`, "Confirm the transaction in Adena Wallet.", "info", 0);

    try {
      const res = await window.adena.DoContract({
        messages: [
          {
            type: "/vm.m_call",
            value: {
              caller: walletState.address,
              send: "",
              pkg_path: pkgPath,
              func,
              args: args.map((a) => String(a ?? ""))
            }
          }
        ],
        gasFee: 1000000,
        gasWanted: 5000000,
        memo
      });

      const txErr = extractTxError(res);
      if (txErr) {
        showToast(`${func} failed`, txErr, "error", 6500);
        return { ok: false, error: txErr, raw: res };
      }

      const hash = res && res.data && res.data.hash ? String(res.data.hash) : "";
      showToast(
        `${func} confirmed!`,
        hash ? `Tx ${hash.slice(0, 12)}… · Refreshing live chain state.` : "Refreshing live chain state.",
        "success",
        4500
      );
      return { ok: true, hash, raw: res };
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      showToast(`${func} failed`, msg, "error", 6500);
      return { ok: false, error: msg };
    } finally {
      walletState.busy = false;
      emitChange();
    }
  }

  // =========================================================================
  // Navbar Wallet Widget
  // =========================================================================
  function closeAllMenus() {
    document.querySelectorAll(".wallet-wrap.open").forEach((w) => w.classList.remove("open"));
  }

  function renderNavWidget() {
    const wrap = document.getElementById("wallet-wrap");
    if (!wrap) return;

    if (!walletState.connected) {
      wrap.classList.remove("open");
      wrap.innerHTML = `<button type="button" id="wallet-btn" class="btn wallet-btn" ${walletState.busy ? "disabled" : ""}>${
        walletState.busy ? "Connecting…" : "Connect Adena"
      }</button>`;
      const btn = wrap.querySelector("#wallet-btn");
      if (btn) btn.onclick = () => connectWallet();
      return;
    }

    const short = shortenAddress(walletState.address);
    wrap.innerHTML = `
      <button type="button" id="wallet-btn" class="btn wallet-btn connected" aria-haspopup="true" aria-expanded="${wrap.classList.contains("open")}">
        <span class="wallet-dot" aria-hidden="true"></span>
        <span class="mono">${escapeHtml(short)}</span>
      </button>
      <div class="wallet-menu" role="menu">
        <div class="mono sm wallet-addr-full">${escapeHtml(walletState.address)}</div>
        ${walletState.chainId ? `<div class="mono sm">Chain: ${escapeHtml(walletState.chainId)}</div>` : ""}
        <div class="wallet-menu-actions">
          <button type="button" class="chip" id="wallet-copy" style="cursor:pointer">copy address</button>
          <button type="button" class="chip wallet-disc" id="wallet-disconnect" style="cursor:pointer">disconnect</button>
        </div>
      </div>
    `;

    const btn = wrap.querySelector("#wallet-btn");
    if (btn) {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const isOpen = wrap.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
      };
    }

    const copyBtn = wrap.querySelector("#wallet-copy");
    if (copyBtn) {
      copyBtn.onclick = async (ev) => {
        ev.stopPropagation();
        try {
          await navigator.clipboard.writeText(walletState.address);
          copyBtn.textContent = "copied";
          setTimeout(() => (copyBtn.textContent = "copy address"), 1200);
        } catch (_) {}
      };
    }

    const discBtn = wrap.querySelector("#wallet-disconnect");
    if (discBtn) {
      discBtn.onclick = (ev) => {
        ev.stopPropagation();
        disconnectWallet();
      };
    }
  }

  document.addEventListener("click", (ev) => {
    if (!ev.target.closest || !ev.target.closest("#wallet-wrap")) {
      closeAllMenus();
    }
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") closeAllMenus();
  });

  // Auto-restore session across page navigation
  function restoreSession() {
    const saved = loadSession();
    renderNavWidget();
    if (saved && saved.connected) {
      walletState.connected = true;
      walletState.address = saved.address || "";
      walletState.chainId = saved.chainId || "";
      emitChange();

      // Verify live with Adena once injected
      const verify = () => {
        if (hasAdena()) {
          refreshAccount(true);
        }
      };
      if (hasAdena()) {
        verify();
      } else {
        setTimeout(verify, 400);
      }
    }
  }

  window.LoreweaveWallet = {
    getState: () => ({ ...walletState }),
    hasAdena,
    connectWallet,
    disconnectWallet,
    callRealm,
    showToast,
    showInstallModal,
    onChange: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", restoreSession);
  } else {
    restoreSession();
  }
})();
