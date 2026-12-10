(() => {
  "use strict";

  // =========================================================================
  // Configuration & Defaults (URL query params override defaults)
  // =========================================================================
  const DEFAULTS = {
    rpc: "https://rpc.onyx.testnets.gno.land:443",
    realm: "gno.land/r/nym-loreweave001/loreweave",
    questsRealm: "gno.land/r/nym-loreweave001/loreweave_quests",
    gnoweb: "https://onyx.testnets.gno.land",
    localGnoweb: "http://127.0.0.1:8888"
  };

  const TYPES = {
    character: ["C", "#5b3fe0"],
    place: ["P", "#8cf26b"],
    event: ["E", "#ff7a2f"],
    item: ["I", "#d62828"],
    concept: ["K", "#f6f5f1"],
    faction: ["F", "#9a9a9a"]
  };

  // Offline snapshot fallback (used if RPC is unreachable)
  const FALLBACK_WORLDS = [
    {
      id: "aetheria",
      name: "Aetheria",
      description: "A floating archipelago of sky-realms stitched together by living lore.",
      canon_quorum: 3,
      canon_approval_pct: 66
    },
    {
      id: "gnome-tavern",
      name: "The Gnome Tavern",
      description: "The hackathon hall where builders, bots and gnomes trade stories.",
      canon_quorum: 2,
      canon_approval_pct: 66
    }
  ];

  const FALLBACK_ENTITIES = [
    { id: "a1", world_id: "aetheria", type: "place", name: "Skyhaven Citadel", is_canon: true, upvotes: 5, downvotes: 0, year: "", description: "Capital of Aetheria, anchored to a drifting crystal reef." },
    { id: "a2", world_id: "aetheria", type: "character", name: "Lyra Windweaver", is_canon: true, upvotes: 4, downvotes: 1, year: "", description: "Archivist-queen who first wrote the Great Weave." },
    { id: "a3", world_id: "aetheria", type: "event", name: "The Great Weave", is_canon: true, upvotes: 6, downvotes: 1, year: "Year 1", description: "The founding ritual that bound the islands with story-thread." },
    { id: "a4", world_id: "aetheria", type: "item", name: "Loomstone", is_canon: false, upvotes: 2, downvotes: 0, year: "", description: "A shard said to remember every tale told near it." },
    { id: "a5", world_id: "aetheria", type: "faction", name: "Order of Threads", is_canon: true, upvotes: 4, downvotes: 0, year: "", description: "Scribes who guard the integrity of Canon." },
    { id: "a6", world_id: "aetheria", type: "concept", name: "Canon Resonance", is_canon: false, upvotes: 1, downvotes: 0, year: "", description: "The belief that agreed lore makes the world physically real." },
    { id: "a7", world_id: "aetheria", type: "event", name: "Fall of the Third Isle", is_canon: false, upvotes: 2, downvotes: 1, year: "Year 212", description: "A disputed collapse, still awaiting Canon." },
    { id: "t1", world_id: "gnome-tavern", type: "place", name: "The Gnome Tavern Hall", is_canon: true, upvotes: 3, downvotes: 0, year: "", description: "Warm, crowded, always one more seat." },
    { id: "t2", world_id: "gnome-tavern", type: "concept", name: "gnomcp Conduit", is_canon: true, upvotes: 3, downvotes: 0, year: "", description: "The bridge that feeds Canon briefs to AI agents." },
    { id: "t3", world_id: "gnome-tavern", type: "place", name: "Onyx Testnet Frontier", is_canon: false, upvotes: 1, downvotes: 0, year: "", description: "The wild edge where new realms are deployed." },
    { id: "t4", world_id: "gnome-tavern", type: "character", name: "Barkeep Bobo", is_canon: true, upvotes: 2, downvotes: 0, year: "", description: "Pours drinks, mints worlds." },
    { id: "t5", world_id: "gnome-tavern", type: "event", name: "Hackathon Kickoff", is_canon: false, upvotes: 1, downvotes: 1, year: "Day 1", description: "The night the first world was seeded." }
  ];

  const FALLBACK_RELATIONS = [
    { from_id: "a2", to_id: "a1", relation_type: "rules from" },
    { from_id: "a2", to_id: "a5", relation_type: "leads" },
    { from_id: "a3", to_id: "a1", relation_type: "founded" },
    { from_id: "a5", to_id: "a6", relation_type: "studies" },
    { from_id: "a4", to_id: "a1", relation_type: "hidden in" },
    { from_id: "a7", to_id: "a1", relation_type: "near" },
    { from_id: "a2", to_id: "a3", relation_type: "performed" },
    { from_id: "a5", to_id: "a4", relation_type: "guards" },
    { from_id: "t4", to_id: "t1", relation_type: "keeps" },
    { from_id: "t2", to_id: "t1", relation_type: "connects to" },
    { from_id: "t2", to_id: "t3", relation_type: "reads from" },
    { from_id: "t1", to_id: "t3", relation_type: "located in" },
    { from_id: "t5", to_id: "t1", relation_type: "held at" },
    { from_id: "t4", to_id: "t5", relation_type: "hosted" }
  ];

  const FALLBACK_LEADERBOARD = [
    { address: "gno1nym…lore7", entities: 6, relations: 9, canon: 5, votes: 14, score: 6 * 5 + 9 * 3 + 5 * 15 + 14 },
    { address: "gno1bobo…tvrn", entities: 4, relations: 6, canon: 3, votes: 11, score: 4 * 5 + 6 * 3 + 3 * 15 + 11 },
    { address: "gno1weav…r42x", entities: 3, relations: 4, canon: 2, votes: 9, score: 3 * 5 + 4 * 3 + 2 * 15 + 9 },
    { address: "gno1gnom…cpq0", entities: 2, relations: 3, canon: 1, votes: 7, score: 2 * 5 + 3 * 3 + 1 * 15 + 7 },
    { address: "gno1onyx…f3ll", entities: 1, relations: 2, canon: 0, votes: 5, score: 1 * 5 + 2 * 3 + 0 * 15 + 5 }
  ];

  function sanitizeHttpUrl(raw, fallback) {
    const val = String(raw || "").trim();
    if (!val) return fallback;
    try {
      const parsed = new URL(val);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return val;
      }
    } catch (_) {}
    return fallback;
  }

  const params = new URLSearchParams(window.location.search);
  const initialRpc = sanitizeHttpUrl(params.get("rpc"), DEFAULTS.rpc);
  const isLocalRpc = initialRpc.includes("127.0.0.1") || initialRpc.includes("localhost");

  const config = {
    rpcUrl: initialRpc,
    realmPath: (params.get("realm") || DEFAULTS.realm).replace(/\/+$/, ""),
    questsRealmPath: DEFAULTS.questsRealm,
    gnowebUrl: sanitizeHttpUrl(params.get("gnoweb"), isLocalRpc ? DEFAULTS.localGnoweb : DEFAULTS.gnoweb).replace(/\/+$/, "")
  };

  const state = {
    w: params.get("world") || "all",
    sel: params.get("entity") || null,
    editingId: null,
    q: "",
    co: false,
    lb: false,
    t: "all",
    worlds: FALLBACK_WORLDS,
    entities: FALLBACK_ENTITIES,
    relations: FALLBACK_RELATIONS,
    leaderboard: FALLBACK_LEADERBOARD,
    isLive: false
  };

  const $ = (s) => document.querySelector(s);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildPageHref(pageFile, extraParams = {}) {
    const next = new URLSearchParams();
    ["rpc", "realm", "gnoweb"].forEach((k) => {
      const v = params.get(k);
      if (v) next.set(k, v);
    });
    Object.entries(extraParams).forEach(([k, v]) => {
      if (v != null && v !== "" && v !== "all") next.set(k, String(v));
    });
    const qs = next.toString();
    return qs ? `./${pageFile}?${qs}` : `./${pageFile}`;
  }

  function getRealmBaseUrl(realmPath = config.realmPath) {
    const realmSubpath = realmPath.replace(/^gno\.land/, "");
    return `${config.gnowebUrl}${realmSubpath}`;
  }

  function getGnowebRoute(subpath) {
    return `${getRealmBaseUrl()}:${subpath}`;
  }

  function getVoteUrl(entityId, voteValue) {
    const q = new URLSearchParams({
      func: "VoteEntity",
      entityID: entityId,
      vote: String(voteValue)
    });
    return `${getRealmBaseUrl()}$help&${q.toString()}`;
  }

  function getRelationVoteUrl(relId, voteValue) {
    const q = new URLSearchParams({
      func: "VoteRelation",
      relID: relId,
      vote: String(voteValue)
    });
    return `${getRealmBaseUrl()}$help&${q.toString()}`;
  }

  function getEditEntityUrl(entity) {
    const q = new URLSearchParams({
      func: "UpdateEntity",
      entityID: entity.id,
      name: entity.name || "",
      desc: entity.description || "",
      tagsCSV: Array.isArray(entity.tags) ? entity.tags.join(",") : ""
    });
    return `${getRealmBaseUrl()}$help&${q.toString()}`;
  }

  function refreshAfterTx() {
    loadLiveChainData();
    setTimeout(() => loadLiveChainData(), 1600);
  }

  function getTypeMeta(type) {
    return TYPES[(type || "").toLowerCase()] || ["?", "#9a9a9a"];
  }

  function byId(id) {
    return state.entities.find((e) => e.id === id);
  }

  function getWorld(id) {
    return state.worlds.find((w) => w.id === id);
  }

  function wname(id) {
    const w = getWorld(id);
    return w ? w.name : id;
  }

  function formatRelType(relType) {
    return String(relType || "").replace(/_/g, " ");
  }

  function shortenAddress(addr) {
    const s = String(addr || "");
    if (s.length <= 16) return s;
    return `${s.slice(0, 8)}…${s.slice(-5)}`;
  }

  // =========================================================================
  // Gno.land vm/qrender RPC Client
  // =========================================================================
  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function base64ToUtf8(b64) {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder("utf-8").decode(bytes);
  }

  async function queryRenderFor(realmPath, renderPath) {
    const cleanRealm = String(realmPath || "").replace(/\/+$/, "");
    const fullQuery = renderPath ? `${cleanRealm}:${renderPath}` : `${cleanRealm}:`;
    const endpoint = config.rpcUrl.replace(/\/+$/, "");

    const payload = {
      jsonrpc: "2.0",
      id: Date.now(),
      method: "abci_query",
      params: {
        path: "vm/qrender",
        data: utf8ToBase64(fullQuery)
      }
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      if (json.error) {
        throw new Error(json.error.data || json.error.message || "RPC error");
      }

      const resp = json.result && json.result.response;
      const respBase = resp && resp.ResponseBase;
      if (respBase && respBase.Error) {
        throw new Error(typeof respBase.Error === "string" ? respBase.Error : JSON.stringify(respBase.Error));
      }

      const b64Data = (respBase && respBase.Data) || (resp && resp.value);
      if (!b64Data) {
        throw new Error(`Empty response for ${fullQuery}`);
      }

      return base64ToUtf8(b64Data);
    } finally {
      clearTimeout(timer);
    }
  }

  function queryRender(renderPath) {
    return queryRenderFor(config.realmPath, renderPath);
  }

  function notifyProofOfLore(title, detail) {
    if (!window.LoreweaveWallet) return;
    window.LoreweaveWallet.showToast(title, detail, "success", 6000, {
      label: "View Proof-of-Lore Leaderboard →",
      href: buildPageHref("leaderboard.html")
    });
  }

  function openAIContextModal(entity) {
    let backdrop = document.getElementById("lw-context-modal");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "lw-context-modal";
      backdrop.className = "lw-modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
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

    const contextUrl = getGnowebRoute(`context/${encodeURIComponent(entity.id)}`);
    const jsonUrl = getGnowebRoute("json");

    backdrop.innerHTML = `
      <div class="frame lw-modal-box wide">
        <div class="lw-modal-head">
          <span class="chip canon">AI / GNOMCP CONTEXT</span>
          <button type="button" class="chip lw-ctx-close" style="cursor:pointer">close</button>
        </div>
        <h3>${escapeHtml(entity.name)} <span class="mono sm">(${escapeHtml(entity.id)})</span></h3>
        <pre class="lw-code" id="lw-ctx-body">Fetching deterministic 1-hop Canon brief from vm/qrender…</pre>
        <div class="row" style="margin:6px 0 0">
          <button type="button" class="btn blk" id="lw-ctx-copy">Copy Markdown</button>
          <button type="button" class="btn" id="lw-ctx-json">Copy /json URL</button>
          <a class="btn" href="${escapeHtml(contextUrl)}" target="_blank" rel="noopener">Open on gnoweb &rarr;</a>
        </div>
      </div>
    `;

    const closeBtn = backdrop.querySelector(".lw-ctx-close");
    if (closeBtn) closeBtn.onclick = () => backdrop.classList.remove("open");

    const bodyEl = backdrop.querySelector("#lw-ctx-body");
    const copyBtn = backdrop.querySelector("#lw-ctx-copy");
    const jsonBtn = backdrop.querySelector("#lw-ctx-json");

    if (copyBtn) {
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(bodyEl.textContent || "");
          copyBtn.textContent = "Copied!";
          setTimeout(() => (copyBtn.textContent = "Copy Markdown"), 1300);
        } catch (_) {}
      };
    }

    if (jsonBtn) {
      jsonBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(jsonUrl);
          jsonBtn.textContent = "Copied /json URL!";
          setTimeout(() => (jsonBtn.textContent = "Copy /json URL"), 1300);
        } catch (_) {}
      };
    }

    backdrop.classList.add("open");

    queryRender(`context/${encodeURIComponent(entity.id)}`)
      .then((md) => {
        bodyEl.textContent = md;
      })
      .catch((err) => {
        bodyEl.textContent =
          `# Loreweave AI Context (Fallback)\n\n` +
          `Entity: ${entity.name} (${entity.id})\n` +
          `World: ${wname(entity.world_id)} | Type: ${entity.type} | Canon: ${entity.is_canon}\n` +
          `Description: ${entity.description || ""}\n\n` +
          `(Live RPC error: ${err && err.message ? err.message : err})`;
      });
  }

  function parseLeaderboardMarkdown(md) {
    const rows = [];
    const lines = String(md || "").split(/\r?\n/);
    for (const line of lines) {
      if (!line.startsWith("|")) continue;
      const cells = line
        .split("|")
        .slice(1, -1)
        .map((c) => c.trim().replace(/\*\*/g, "").replace(/`/g, ""));
      if (cells.length < 7) continue;
      if (!cells[0].startsWith("#")) continue;

      const score = parseInt(cells[2], 10);
      const canon = parseInt(cells[3], 10);
      const entities = parseInt(cells[4], 10);
      const relations = parseInt(cells[5], 10);
      const votes = parseInt(cells[6], 10);
      if (Number.isNaN(score)) continue;

      rows.push({
        address: cells[1],
        entities: Number.isNaN(entities) ? 0 : entities,
        relations: Number.isNaN(relations) ? 0 : relations,
        canon: Number.isNaN(canon) ? 0 : canon,
        votes: Number.isNaN(votes) ? 0 : votes,
        score
      });
    }
    return rows;
  }

  // =========================================================================
  // Filtering & Shared UI Helpers
  // =========================================================================
  function vis() {
    return state.entities.filter((e) => {
      if (state.w !== "all" && e.world_id !== state.w) return false;
      if (state.co && !e.is_canon) return false;
      if (state.t !== "all" && (e.type || "").toLowerCase() !== state.t) return false;
      if (state.q) {
        const haystack = [
          e.id,
          e.name,
          e.description,
          e.type,
          e.world_id,
          ...(Array.isArray(e.tags) ? e.tags : [])
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(state.q)) return false;
      }
      return true;
    });
  }

  function pills(el, items, key) {
    if (!el) return;
    el.innerHTML = "";
    items.forEach(([v, l]) => {
      const b = document.createElement("button");
      b.className = "pill" + (state[key] === v ? " on" : "");
      b.textContent = l;
      b.onclick = () => {
        state[key] = v;
        draw();
      };
      el.appendChild(b);
    });
  }

  function ico(type) {
    const [letter, color] = getTypeMeta(type);
    return `<div class="ico" style="background:${color}">${escapeHtml(letter)}</div>`;
  }

  // =========================================================================
  // Stats Counters (if present on page)
  // =========================================================================
  function renderStats() {
    const worldsEl = $("#stat-worlds");
    const entitiesEl = $("#stat-entities");
    const relationsEl = $("#stat-relations");
    const canonEl = $("#stat-canon");

    if (worldsEl) worldsEl.textContent = String(state.worlds.length);
    if (entitiesEl) entitiesEl.textContent = String(state.entities.length);
    if (relationsEl) relationsEl.textContent = String(state.relations.length);
    if (canonEl) canonEl.textContent = String(state.entities.filter((e) => e.is_canon).length);
  }

  // =========================================================================
  // Force-Directed Graph (runs on pages with #graph)
  // =========================================================================
  let sim = null;

  function graph() {
    const graphEl = $("#graph");
    if (!graphEl || typeof window.d3 === "undefined") return;

    const svg = window.d3.select(graphEl);
    svg.selectAll("*").remove();
    if (sim) sim.stop();

    const ns = vis().map((e) => ({ id: e.id, e }));
    const ids = new Set(ns.map((n) => n.id));
    const ls = state.relations
      .filter((r) => ids.has(r.from_id) && ids.has(r.to_id))
      .map((r) => ({ source: r.from_id, target: r.to_id, l: formatRelType(r.relation_type) }));

    svg
      .append("defs")
      .append("marker")
      .attr("id", "ar")
      .attr("viewBox", "0 0 10 10")
      .attr("refX", 9)
      .attr("refY", 5)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0 0L10 5L0 10z")
      .attr("fill", "#777");

    const link = svg
      .append("g")
      .selectAll("line")
      .data(ls)
      .join("line")
      .attr("stroke", "#777")
      .attr("stroke-width", 2)
      .attr("marker-end", "url(#ar)");

    const lab = svg
      .append("g")
      .selectAll("text")
      .data(ls)
      .join("text")
      .text((d) => d.l)
      .attr("font-family", "Space Mono,monospace")
      .attr("font-size", 11)
      .attr("text-anchor", "middle")
      .attr("fill", "currentColor")
      .attr("paint-order", "stroke")
      .attr("stroke", "var(--card)")
      .attr("stroke-width", 4)
      .style("opacity", state.lb ? 1 : 0)
      .style("pointer-events", "none");

    const node = svg
      .append("g")
      .selectAll("g")
      .data(ns)
      .join("g")
      .style("cursor", "pointer");

    node
      .append("circle")
      .attr("r", (d) => (d.e.is_canon ? 26 : 22))
      .attr("fill", (d) => getTypeMeta(d.e.type)[1])
      .attr("stroke", (d) => (d.e.is_canon ? "#f0b400" : "#0d0d0d"))
      .attr("stroke-width", (d) => (d.e.is_canon ? 5 : 3))
      .attr("stroke-dasharray", (d) => (d.e.is_canon ? null : "5 4"));

    node
      .append("text")
      .text((d) => getTypeMeta(d.e.type)[0])
      .attr("text-anchor", "middle")
      .attr("dy", ".35em")
      .attr("font-family", "Archivo Black,sans-serif")
      .attr("font-size", 15)
      .attr("fill", (d) => {
        const t = (d.e.type || "").toLowerCase();
        return t === "character" || t === "item" ? "#fff" : "#0d0d0d";
      })
      .style("pointer-events", "none");

    node
      .append("text")
      .text((d) => d.e.name)
      .attr("y", 42)
      .attr("text-anchor", "middle")
      .attr("font-family", "Inter,sans-serif")
      .attr("font-weight", 700)
      .attr("font-size", 12)
      .attr("fill", "currentColor")
      .attr("paint-order", "stroke")
      .attr("stroke", "var(--card)")
      .attr("stroke-width", 4)
      .style("pointer-events", "none");

    node
      .on("click", (_, d) => {
        state.sel = d.id;
        insp();
        hl();
      })
      .on("dblclick", (_, d) => {
        d.fx = d.fx == null ? d.x : null;
        d.fy = d.fy == null ? d.y : null;
      })
      .on("mouseover", (_, d) => hl(d.id))
      .on("mouseout", () => hl())
      .call(
        window.d3
          .drag()
          .on("start", (ev, d) => {
            if (!ev.active) sim.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (ev, d) => {
            d.fx = ev.x;
            d.fy = ev.y;
          })
          .on("end", (ev) => {
            if (!ev.active) sim.alphaTarget(0);
          })
      );

    function hl(h) {
      const f = h || state.sel;
      link
        .attr("stroke", (d) => (f && (d.source.id === f || d.target.id === f) ? "#d62828" : "#777"))
        .attr("stroke-width", (d) => (f && (d.source.id === f || d.target.id === f) ? 3.5 : 2));
      lab.style("opacity", (d) => (state.lb || (f && (d.source.id === f || d.target.id === f)) ? 1 : 0));
      node.style("opacity", (d) => {
        if (!f) return 1;
        const nb = ls.some(
          (l) => (l.source.id === f && l.target.id === d.id) || (l.target.id === f && l.source.id === d.id)
        );
        return d.id === f || nb ? 1 : 0.3;
      });
    }

    const worldIds = state.worlds.map((w) => w.id);
    const cx = (d) => {
      if (state.w !== "all" || worldIds.length <= 1) return 350;
      const idx = worldIds.indexOf(d.e.world_id);
      if (idx < 0) return 350;
      const span = 440;
      const start = 350 - span / 2;
      return start + (span * idx) / (worldIds.length - 1);
    };

    sim = window.d3
      .forceSimulation(ns)
      .force("link", window.d3.forceLink(ls).id((d) => d.id).distance(130))
      .force("charge", window.d3.forceManyBody().strength(-520))
      .force("collide", window.d3.forceCollide(48))
      .force("x", window.d3.forceX(cx).strength(0.12))
      .force("y", window.d3.forceY(250).strength(0.08))
      .on("tick", () => {
        ns.forEach((d) => {
          d.x = Math.max(40, Math.min(660, d.x));
          d.y = Math.max(40, Math.min(470, d.y));
        });
        link
          .attr("x1", (d) => d.source.x)
          .attr("y1", (d) => d.source.y)
          .attr("x2", (d) => {
            const a = Math.atan2(d.target.y - d.source.y, d.target.x - d.source.x);
            return d.target.x - Math.cos(a) * 30;
          })
          .attr("y2", (d) => {
            const a = Math.atan2(d.target.y - d.source.y, d.target.x - d.source.x);
            return d.target.y - Math.sin(a) * 30;
          });
        lab
          .attr("x", (d) => (d.source.x + d.target.x) / 2)
          .attr("y", (d) => (d.source.y + d.target.y) / 2);
        node.attr("transform", (d) => `translate(${d.x},${d.y})`);
      });

    hl();
  }

  // =========================================================================
  // Inspector Panel (runs on pages with #insp)
  // =========================================================================
  function insp() {
    const el = $("#insp");
    if (!el) return;

    const e = state.sel && byId(state.sel);
    if (!e) {
      el.innerHTML =
        '<div class="mono sm">INSPECTOR</div><h3>Pick a node.</h3><p class="sm">Click any entity in the graph or codex to see its Canon status, votes and relations.</p>';
      return;
    }

    const w = getWorld(e.world_id) || { canon_quorum: 3, canon_approval_pct: 66 };
    const quorum = Math.max(1, w.canon_quorum || 1);
    const approvalPct = w.canon_approval_pct || 66;
    const up = e.upvotes || 0;
    const down = e.downvotes || 0;
    const tot = up + down;
    const prog = Math.min(100, (tot / quorum) * 100);
    const appr = tot ? Math.round((up / tot) * 100) : 0;

    const out = state.relations.filter((r) => r.from_id === e.id);
    const inn = state.relations.filter((r) => r.to_id === e.id);

    const wallet = window.LoreweaveWallet ? window.LoreweaveWallet.getState() : { connected: false, address: "", busy: false };
    const isCreator = Boolean(wallet.connected && e.creator && wallet.address === e.creator);
    const isEditing = !e.is_canon && state.editingId === e.id;
    const tagsCSV = Array.isArray(e.tags) ? e.tags.join(", ") : "";

    const renderRelCard = (r, targetId, dir) => {
      const target = byId(targetId);
      if (!target) return "";
      const label = escapeHtml(formatRelType(r.relation_type));
      const targetName = escapeHtml(target.name);
      const rUp = r.upvotes || 0;
      const rDown = r.downvotes || 0;
      const rTot = rUp + rDown;
      const rId = r.id || "";

      return `
        <div class="rel-item">
          <button type="button" class="rel-jump" data-id="${escapeHtml(target.id)}">
            ${dir === "o" ? "" : "← "}<b>${label}</b> ${dir === "o" ? "→" : ""} ${targetName}
          </button>
          <div class="rel-foot">
            <div class="rel-meta">
              <span class="chip ${r.is_canon ? "canon" : "draft"}">${r.is_canon ? "CANON" : "DRAFT"}</span>
              <span class="mono sm">${rTot}/${quorum} · +${rUp}/-${rDown}</span>
            </div>
            ${
              rId
                ? `<div class="rel-votes">
                    <button type="button" class="vbtn" data-rel-vote="1" data-rel-id="${escapeHtml(rId)}" title="Upvote relation (+1)" ${wallet.busy ? "disabled" : ""}>▲</button>
                    <button type="button" class="vbtn down" data-rel-vote="-1" data-rel-id="${escapeHtml(rId)}" title="Downvote relation (-1)" ${wallet.busy ? "disabled" : ""}>▼</button>
                    <button type="button" class="vbtn" data-rel-vote="0" data-rel-id="${escapeHtml(rId)}" title="Retract relation vote (0)" ${wallet.busy ? "disabled" : ""}>↺</button>
                  </div>`
                : ""
            }
          </div>
        </div>
      `;
    };

    const relHtml =
      out.map((r) => renderRelCard(r, r.to_id, "o")).join("") +
      inn.map((r) => renderRelCard(r, r.from_id, "i")).join("");

    const lockHtml = e.is_canon
      ? `<div class="canon-lock">★ <b>Permanent Canon Lock.</b> Reached quorum (${quorum}) &amp; approval (${approvalPct}%). Even the creator can no longer edit this entity on-chain.</div>`
      : "";

    const editFormHtml = isEditing
      ? `
        <form class="edit-form" id="edit-draft-form">
          <div class="mono sm" style="margin-bottom:8px">EDIT DRAFT (ON-CHAIN)</div>
          <div class="field">
            <label for="ed-name">Name</label>
            <input id="ed-name" type="text" required maxlength="100" value="${escapeHtml(e.name)}">
          </div>
          <div class="field">
            <label for="ed-desc">Description</label>
            <textarea id="ed-desc" required maxlength="1200">${escapeHtml(e.description || "")}</textarea>
          </div>
          <div class="field">
            <label for="ed-tags">Tags (comma-separated)</label>
            <input id="ed-tags" type="text" value="${escapeHtml(tagsCSV)}" placeholder="hero, navigator, canon">
          </div>
          ${
            !isCreator && e.creator
              ? `<div class="sm" style="margin-bottom:8px">Note: On-chain <code>UpdateEntity</code> only accepts transactions from the original creator (<span class="mono">${escapeHtml(shortenAddress(e.creator))}</span>).</div>`
              : ""
          }
          <div class="row" style="margin:8px 0 0">
            <button type="submit" class="btn red" ${wallet.busy ? "disabled" : ""}>Save via Adena</button>
            <button type="button" class="btn" id="ed-cancel">Cancel</button>
          </div>
        </form>
      `
      : "";

    el.innerHTML = `
      <div style="display:flex;gap:12px;align-items:center">
        ${ico(e.type)}
        <div>
          <span class="chip ${e.is_canon ? "canon" : "draft"}">${e.is_canon ? "CANON" : "DRAFT"}</span>
          <span class="chip">${escapeHtml(e.type)}</span>
        </div>
      </div>
      <h3>${escapeHtml(e.name)}</h3>
      <div class="sm">${escapeHtml(wname(e.world_id))} · <span class="mono">${escapeHtml(e.id)}</span> <button type="button" class="chip" id="cp" style="cursor:pointer">copy id</button></div>
      <p>${escapeHtml(e.description || "No description provided.")}${e.year ? ` <span class="mono sm">(${escapeHtml(e.year)})</span>` : ""}</p>
      ${
        Array.isArray(e.tags) && e.tags.length
          ? `<div style="margin-bottom:10px">${e.tags.map((t) => `<span class="chip">#${escapeHtml(t)}</span>`).join("")}</div>`
          : ""
      }
      <div class="mono sm">CANON CONSENSUS</div>
      <div class="bar q" title="quorum"><i style="width:${prog}%"></i></div>
      <div class="sm">${tot}/${quorum} votes for quorum</div>
      <div class="bar"><i style="width:${appr}%"></i></div>
      <div class="sm">${up} up · ${down} down · ${appr}% approval (needs ${approvalPct}%)</div>
      ${lockHtml}
      <div class="row">
        <button type="button" class="btn" data-ent-vote="1" ${wallet.busy ? "disabled" : ""}>▲ Upvote</button>
        <button type="button" class="btn" data-ent-vote="-1" ${wallet.busy ? "disabled" : ""}>▼ Downvote</button>
        <button type="button" class="btn" data-ent-vote="0" ${wallet.busy ? "disabled" : ""}>↺ Retract</button>
        ${
          !e.is_canon
            ? `<button type="button" class="btn ${isCreator ? "blk" : ""}" id="toggle-edit-btn" ${wallet.busy ? "disabled" : ""}>✎ ${isEditing ? "Close Edit" : "Edit Draft"}</button>`
            : ""
        }
        <button type="button" class="btn" id="open-ai-ctx-btn">AI context</button>
      </div>
      ${editFormHtml}
      <div class="mono sm">RELATIONS</div>
      ${relHtml || '<div class="sm">No relations yet.</div>'}
    `;

    const aiCtxBtn = $("#open-ai-ctx-btn");
    if (aiCtxBtn) {
      aiCtxBtn.onclick = () => openAIContextModal(e);
    }

    // Entity vote handlers
    el.querySelectorAll("[data-ent-vote]").forEach((btn) => {
      btn.onclick = async () => {
        const voteVal = btn.getAttribute("data-ent-vote");
        const fallback = getVoteUrl(e.id, voteVal);
        if (!window.LoreweaveWallet) {
          window.open(fallback, "_blank", "noopener");
          return;
        }
        const wasCanon = Boolean(e.is_canon);
        const res = await window.LoreweaveWallet.callRealm(
          config.realmPath,
          "VoteEntity",
          [e.id, voteVal],
          `Loreweave VoteEntity ${e.id} (${voteVal})`,
          fallback
        );
        if (res.ok) {
          const pts = voteVal === "0" ? "Vote retracted." : "+1 Proof-of-Lore vote point (+15 bonus if Canon locks!).";
          notifyProofOfLore(wasCanon ? "Vote confirmed!" : "Vote recorded!", pts);
          refreshAfterTx();
        }
      };
    });

    // Relation vote handlers
    el.querySelectorAll("[data-rel-vote]").forEach((btn) => {
      btn.onclick = async (ev) => {
        ev.stopPropagation();
        const relId = btn.getAttribute("data-rel-id");
        const voteVal = btn.getAttribute("data-rel-vote");
        const fallback = getRelationVoteUrl(relId, voteVal);
        if (!window.LoreweaveWallet) {
          window.open(fallback, "_blank", "noopener");
          return;
        }
        const res = await window.LoreweaveWallet.callRealm(
          config.realmPath,
          "VoteRelation",
          [relId, voteVal],
          `Loreweave VoteRelation ${relId} (${voteVal})`,
          fallback
        );
        if (res.ok) {
          const pts = voteVal === "0" ? "Relation vote retracted." : "+1 Proof-of-Lore vote point (+15 bonus if Canon locks!).";
          notifyProofOfLore("Relation vote recorded!", pts);
          refreshAfterTx();
        }
      };
    });

    // Relation jump handlers
    el.querySelectorAll(".rel-jump").forEach((b) => {
      b.onclick = () => {
        state.sel = b.dataset.id;
        state.editingId = null;
        draw();
      };
    });

    // Draft Edit toggle & form submit
    const editToggleBtn = $("#toggle-edit-btn");
    if (editToggleBtn) {
      editToggleBtn.onclick = () => {
        state.editingId = isEditing ? null : e.id;
        insp();
      };
    }

    const editCancelBtn = $("#ed-cancel");
    if (editCancelBtn) {
      editCancelBtn.onclick = () => {
        state.editingId = null;
        insp();
      };
    }

    const editForm = $("#edit-draft-form");
    if (editForm) {
      editForm.onsubmit = async (ev) => {
        ev.preventDefault();
        const newName = ($("#ed-name").value || "").trim();
        const newDesc = ($("#ed-desc").value || "").trim();
        const newTags = ($("#ed-tags").value || "").trim();
        if (!newName || !newDesc) return;

        const fallback = getEditEntityUrl({ ...e, name: newName, description: newDesc, tags: newTags ? newTags.split(",") : [] });
        if (!window.LoreweaveWallet) {
          window.open(fallback, "_blank", "noopener");
          return;
        }
        const res = await window.LoreweaveWallet.callRealm(
          config.realmPath,
          "UpdateEntity",
          [e.id, newName, newDesc, newTags],
          `Loreweave UpdateEntity ${e.id}`,
          fallback
        );
        if (res.ok) {
          state.editingId = null;
          refreshAfterTx();
        }
      };
    }

    const cpBtn = $("#cp");
    if (cpBtn) {
      cpBtn.onclick = (ev) => {
        try {
          navigator.clipboard.writeText(e.id);
        } catch (_) {}
        ev.target.textContent = "copied";
      };
    }
  }

  // =========================================================================
  // Codex, Timeline & Leaderboard Views
  // =========================================================================
  function codex() {
    const gridEl = $("#grid");
    if (!gridEl) return;

    const hasGraphOnPage = Boolean($("#graph"));
    const items = vis();
    gridEl.innerHTML =
      items
        .map(
          (e) =>
            `<div class="card" data-id="${escapeHtml(e.id)}" data-world="${escapeHtml(e.world_id)}">${ico(e.type)}<h3>${escapeHtml(e.name)}</h3><span class="chip ${e.is_canon ? "canon" : "draft"}">${e.is_canon ? "CANON" : "DRAFT"}</span><span class="chip">${escapeHtml(wname(e.world_id))}</span><p style="margin-top:10px">${escapeHtml(e.description || "")}</p></div>`
        )
        .join("") || '<p class="sm">Nothing matches.</p>';

    gridEl.querySelectorAll(".card").forEach((c) => {
      c.onclick = () => {
        if (hasGraphOnPage) {
          state.sel = c.dataset.id;
          draw();
          $("#explore").scrollIntoView();
        } else {
          window.location.href = buildPageHref("graph.html", {
            world: state.w !== "all" ? state.w : "",
            entity: c.dataset.id
          });
        }
      };
    });
  }

  function timeline() {
    const tlEl = $("#tl");
    if (!tlEl) return;

    const ev = vis().filter((e) => (e.type || "").toLowerCase() === "event");
    const parseNum = (s) => parseInt(String(s || "").replace(/\D/g, ""), 10) || 0;
    ev.sort((a, b) => {
      if (a.year || b.year) return parseNum(a.year) - parseNum(b.year);
      return parseNum(a.id) - parseNum(b.id);
    });

    tlEl.innerHTML =
      ev
        .map((e) => {
          const meta = e.year
            ? `${escapeHtml(e.year)} · ${escapeHtml(wname(e.world_id))}`
            : `${escapeHtml(e.id)} · ${escapeHtml(wname(e.world_id))}`;
          const inspectHref = buildPageHref("graph.html", { entity: e.id });
          return `<div class="ev ${e.is_canon ? "c" : ""}"><span class="mono sm">${meta}</span><h3 class="hd" style="font-size:22px"><a href="${escapeHtml(inspectHref)}" style="color:inherit;text-decoration:none">${escapeHtml(e.name)}</a></h3><span class="chip ${e.is_canon ? "canon" : "draft"}">${e.is_canon ? "CANON" : "DRAFT"}</span><p style="margin:6px 0 0">${escapeHtml(e.description || "")}</p></div>`;
        })
        .join("") || '<p class="sm">No events in this view.</p>';
  }

  function renderLeaderboard() {
    const tbody = $("#lb-t tbody");
    if (!tbody) return;

    if (!state.leaderboard.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="sm">No contributors yet.</td></tr>';
      return;
    }
    tbody.innerHTML = state.leaderboard
      .map(
        (s, i) =>
          `<tr><td>${i + 1}</td><td class="mono" title="${escapeHtml(s.address)}">${escapeHtml(shortenAddress(s.address))}</td><td>${s.entities}</td><td>${s.relations}</td><td>${s.canon}</td><td>${s.votes}</td><td><b>${s.score}</b></td></tr>`
      )
      .join("");
  }

  function draw() {
    pills($("#worlds"), [["all", "All worlds"], ...state.worlds.map((w) => [w.id, w.name])], "w");
    pills($("#types"), [["all", "All"], ...Object.keys(TYPES).map((t) => [t, t])], "t");

    const wdescEl = $("#wdesc");
    if (wdescEl) {
      const w = getWorld(state.w);
      wdescEl.textContent = w
        ? `${w.description} Canon rule: quorum ${w.canon_quorum} · ${w.canon_approval_pct}% approval.`
        : `${state.worlds.length} live world${state.worlds.length === 1 ? "" : "s"}. Canon rules differ per world.`;
    }

    if (state.sel && !vis().some((e) => e.id === state.sel)) {
      state.sel = null;
    }

    renderStats();
    graph();
    insp();
    codex();
    timeline();
    syncStudioSelectors();
    syncQuestSelectors();
  }

  // =========================================================================
  // Creation Studio (create.html)
  // =========================================================================
  function getTxHelpUrl(realmPath, func, argObj) {
    const q = new URLSearchParams({ func, ...argObj });
    return `${getRealmBaseUrl(realmPath)}$help&${q.toString()}`;
  }

  function syncStudioSelectors() {
    if (!$("#studio")) return;

    const worldOpts = state.worlds
      .map((w) => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)} (${escapeHtml(w.id)})</option>`)
      .join("");

    ["#ce-world", "#cr-world"].forEach((selId) => {
      const sel = $(selId);
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = worldOpts;
      if (prev && state.worlds.some((w) => w.id === prev)) {
        sel.value = prev;
      }
    });

    syncRelationEntityDropdowns();
    updateStudioFallbacks();
  }

  function syncRelationEntityDropdowns() {
    const worldSel = $("#cr-world");
    const fromSel = $("#cr-from");
    const toSel = $("#cr-to");
    if (!worldSel || !fromSel || !toSel) return;

    const wid = worldSel.value || (state.worlds[0] && state.worlds[0].id) || "";
    const ents = state.entities.filter((e) => e.world_id === wid);

    const prevFrom = fromSel.value;
    const prevTo = toSel.value;

    if (ents.length === 0) {
      fromSel.innerHTML = '<option value="">No entities in this world yet</option>';
      toSel.innerHTML = '<option value="">No entities in this world yet</option>';
      return;
    }

    fromSel.innerHTML = ents
      .map((e) => `<option value="${escapeHtml(e.id)}">${escapeHtml(e.name)} (${escapeHtml(e.type)})</option>`)
      .join("");
    if (prevFrom && ents.some((e) => e.id === prevFrom)) {
      fromSel.value = prevFrom;
    }

    const chosenFrom = fromSel.value;
    const targetEnts = ents.filter((e) => e.id !== chosenFrom);
    toSel.innerHTML =
      targetEnts
        .map((e) => `<option value="${escapeHtml(e.id)}">${escapeHtml(e.name)} (${escapeHtml(e.type)})</option>`)
        .join("") || '<option value="">Need at least 2 entities in this world</option>';
    if (prevTo && targetEnts.some((e) => e.id === prevTo)) {
      toSel.value = prevTo;
    }
  }

  function updateStudioFallbacks() {
    const ceFb = $("#ce-gnoweb-fallback");
    if (ceFb) {
      ceFb.href = getTxHelpUrl(config.realmPath, "CreateEntity", {
        worldID: ($("#ce-world") && $("#ce-world").value) || "",
        entityType: ($("#ce-type") && $("#ce-type").value) || "character",
        name: ($("#ce-name") && $("#ce-name").value) || "",
        desc: ($("#ce-desc") && $("#ce-desc").value) || "",
        tagsCSV: ($("#ce-tags") && $("#ce-tags").value) || ""
      });
    }

    const crFb = $("#cr-gnoweb-fallback");
    if (crFb) {
      crFb.href = getTxHelpUrl(config.realmPath, "CreateRelation", {
        fromID: ($("#cr-from") && $("#cr-from").value) || "",
        toID: ($("#cr-to") && $("#cr-to").value) || "",
        relType: ($("#cr-type") && $("#cr-type").value) || "allied_with",
        desc: ($("#cr-desc") && $("#cr-desc").value) || ""
      });
    }

    const cwFb = $("#cw-gnoweb-fallback");
    if (cwFb) {
      cwFb.href = getTxHelpUrl(config.realmPath, "CreateWorld", {
        id: ($("#cw-id") && $("#cw-id").value) || "",
        name: ($("#cw-name") && $("#cw-name").value) || "",
        desc: ($("#cw-desc") && $("#cw-desc").value) || "",
        quorum: ($("#cw-quorum") && $("#cw-quorum").value) || "3",
        approvalPct: ($("#cw-pct") && $("#cw-pct").value) || "66"
      });
    }
  }

  function initStudio() {
    if (!$("#studio")) return;

    // Tabs
    const tabs = document.querySelectorAll("[data-studio-tab]");
    const panels = document.querySelectorAll("[data-studio-panel]");
    tabs.forEach((t) => {
      t.onclick = () => {
        const key = t.getAttribute("data-studio-tab");
        tabs.forEach((x) => {
          const active = x.getAttribute("data-studio-tab") === key;
          x.classList.toggle("on", active);
          x.setAttribute("aria-selected", String(active));
        });
        panels.forEach((p) => {
          p.classList.toggle("hide", p.getAttribute("data-studio-panel") !== key);
        });
      };
    });

    // Color-coded Entity Type picker
    const picker = $("#ce-type-picker");
    const typeInput = $("#ce-type");
    if (picker && typeInput) {
      picker.innerHTML = Object.entries(TYPES)
        .map(
          ([key, [letter, color]]) =>
            `<button type="button" class="type-opt${key === typeInput.value ? " on" : ""}" data-type-key="${escapeHtml(key)}"><span class="swatch" style="background:${color}"></span>${escapeHtml(key)} (${escapeHtml(letter)})</button>`
        )
        .join("");

      picker.querySelectorAll(".type-opt").forEach((btn) => {
        btn.onclick = () => {
          const k = btn.getAttribute("data-type-key");
          typeInput.value = k;
          picker.querySelectorAll(".type-opt").forEach((b) => b.classList.toggle("on", b === btn));
          updateStudioFallbacks();
        };
      });
    }

    // Relation type quick-fill suggestions
    document.querySelectorAll("[data-rel-suggest]").forEach((chip) => {
      chip.onclick = () => {
        const inp = $("#cr-type");
        if (inp) {
          inp.value = chip.getAttribute("data-rel-suggest");
          updateStudioFallbacks();
        }
      };
    });

    // World change updates From/To dropdowns
    const crWorld = $("#cr-world");
    if (crWorld) crWorld.onchange = () => { syncRelationEntityDropdowns(); updateStudioFallbacks(); };
    const crFrom = $("#cr-from");
    if (crFrom) crFrom.onchange = () => { syncRelationEntityDropdowns(); updateStudioFallbacks(); };

    // Live Canon Rule preview
    const updateRulePreview = () => {
      const q = parseInt(($("#cw-quorum") && $("#cw-quorum").value) || "3", 10) || 1;
      const pct = parseInt(($("#cw-pct") && $("#cw-pct").value) || "66", 10) || 66;
      const prev = $("#cw-rule-preview");
      if (prev) {
        prev.textContent = `Locks forever at ${q} vote${q === 1 ? "" : "s"} with ≥ ${pct}% approval.`;
      }
      updateStudioFallbacks();
    };
    ["#cw-quorum", "#cw-pct", "#cw-id", "#cw-name", "#cw-desc", "#ce-world", "#ce-name", "#ce-desc", "#ce-tags", "#cr-to", "#cr-type", "#cr-desc"].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener("input", updateRulePreview);
    });
    updateRulePreview();

    // Form 1: Create Entity
    const ceForm = $("#form-create-entity");
    if (ceForm) {
      ceForm.onsubmit = async (ev) => {
        ev.preventDefault();
        const worldID = $("#ce-world").value;
        const entityType = $("#ce-type").value;
        const name = $("#ce-name").value.trim();
        const desc = $("#ce-desc").value.trim();
        const tagsCSV = $("#ce-tags").value.trim();
        if (!worldID || !name || !desc) return;

        const fallback = $("#ce-gnoweb-fallback").href;
        const res = await window.LoreweaveWallet.callRealm(
          config.realmPath,
          "CreateEntity",
          [worldID, entityType, name, desc, tagsCSV],
          `Loreweave CreateEntity ${name}`,
          fallback
        );
        if (res.ok) {
          notifyProofOfLore("Entity published! (+5 pts)", `"${name}" is live on-chain as a Draft. Rally votes to lock it into Canon!`);
          const box = $("#ce-result");
          if (box) {
            const href = buildPageHref("graph.html", { world: worldID });
            box.innerHTML = `<b>Published "${escapeHtml(name)}"!</b> <a href="${escapeHtml(href)}">Inspect &amp; vote in the Graph &rarr;</a>`;
            box.classList.remove("hide");
          }
          ceForm.reset();
          refreshAfterTx();
        }
      };
    }

    // Form 2: Create Relation
    const crForm = $("#form-create-relation");
    if (crForm) {
      crForm.onsubmit = async (ev) => {
        ev.preventDefault();
        const fromID = $("#cr-from").value;
        const toID = $("#cr-to").value;
        const relType = $("#cr-type").value.trim();
        const desc = $("#cr-desc").value.trim();
        const worldID = $("#cr-world").value;
        if (!fromID || !toID || fromID === toID || !relType) return;

        const fallback = $("#cr-gnoweb-fallback").href;
        const res = await window.LoreweaveWallet.callRealm(
          config.realmPath,
          "CreateRelation",
          [fromID, toID, relType, desc],
          `Loreweave CreateRelation ${fromID} -> ${toID}`,
          fallback
        );
        if (res.ok) {
          notifyProofOfLore("Relation linked! (+3 pts)", `Connected ${fromID} → ${relType} → ${toID} on-chain.`);
          const box = $("#cr-result");
          if (box) {
            const href = buildPageHref("graph.html", { world: worldID, entity: fromID });
            box.innerHTML = `<b>Relation linked!</b> <a href="${escapeHtml(href)}">View edge in the Graph &rarr;</a>`;
            box.classList.remove("hide");
          }
          $("#cr-desc").value = "";
          refreshAfterTx();
        }
      };
    }

    // Form 3: Create World
    const cwForm = $("#form-create-world");
    if (cwForm) {
      cwForm.onsubmit = async (ev) => {
        ev.preventDefault();
        const id = $("#cw-id").value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
        const name = $("#cw-name").value.trim();
        const desc = $("#cw-desc").value.trim();
        const quorum = String(parseInt($("#cw-quorum").value, 10) || 3);
        const approvalPct = String(parseInt($("#cw-pct").value, 10) || 66);
        if (!id || !name || !desc) return;

        const fallback = $("#cw-gnoweb-fallback").href;
        const res = await window.LoreweaveWallet.callRealm(
          config.realmPath,
          "CreateWorld",
          [id, name, desc, quorum, approvalPct],
          `Loreweave CreateWorld ${id}`,
          fallback
        );
        if (res.ok) {
          notifyProofOfLore("World created!", `"${name}" (${id}) is now live on Gno.land.`);
          const box = $("#cw-result");
          if (box) {
            const href = buildPageHref("graph.html", { world: id });
            box.innerHTML = `<b>World "${escapeHtml(name)}" created!</b> <a href="${escapeHtml(href)}">Open world in Graph &rarr;</a>`;
            box.classList.remove("hide");
          }
          cwForm.reset();
          updateRulePreview();
          refreshAfterTx();
        }
      };
    }
  }

  // =========================================================================
  // Canon-Gated Quest Board (quests.html)
  // =========================================================================
  const questsState = { active: [], completed: [], loaded: false };

  function parseMarkdownLink(cell) {
    const m = String(cell || "").match(/\[(?:\*\*)?([^\]]+?)(?:\*\*)?\]\(([^)]+)\)/);
    if (!m) return { text: String(cell || "").trim(), href: "" };
    return { text: m[1].trim(), href: m[2].trim() };
  }

  function extractLastSegment(href) {
    const clean = String(href || "").split("?")[0];
    const parts = clean.split("/");
    return parts[parts.length - 1] || "";
  }

  function parseQuestsMarkdown(md) {
    const active = [];
    const completed = [];
    let section = "";
    const lines = String(md || "").split(/\r?\n/);

    for (const line of lines) {
      if (line.startsWith("## Active Quests")) {
        section = "active";
        continue;
      }
      if (line.startsWith("## Completed Quests")) {
        section = "completed";
        continue;
      }
      if (!line.startsWith("|") || line.includes("| :---") || line.startsWith("| Quest |")) continue;

      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      if (section === "active" && cells.length >= 4) {
        const q = parseMarkdownLink(cells[0]);
        const w = parseMarkdownLink(cells[1]);
        const h = parseMarkdownLink(cells[2]);
        const p = parseMarkdownLink(cells[3]);
        active.push({
          id: extractLastSegment(q.href),
          title: q.text,
          worldId: w.text,
          heroName: h.text,
          heroId: extractLastSegment(h.href),
          placeName: p.text,
          placeId: extractLastSegment(p.href)
        });
      } else if (section === "completed" && cells.length >= 4) {
        const q = parseMarkdownLink(cells[0]);
        const h = parseMarkdownLink(cells[1]);
        const p = parseMarkdownLink(cells[2]);
        completed.push({
          id: extractLastSegment(q.href),
          title: q.text,
          heroName: h.text,
          heroId: extractLastSegment(h.href),
          placeName: p.text,
          placeId: extractLastSegment(p.href),
          outcome: cells[3]
        });
      }
    }
    return { active, completed };
  }

  function renderQuests() {
    const activeEl = $("#active-quests");
    const completedEl = $("#completed-quests");
    const statusEl = $("#quests-status");
    if (!activeEl || !completedEl) return;

    if (statusEl) {
      statusEl.textContent = questsState.loaded
        ? `${questsState.active.length} active · ${questsState.completed.length} completed`
        : "Offline preview";
    }

    activeEl.innerHTML =
      questsState.active
        .map(
          (q) => `
          <div class="quest-card">
            <div>
              <span class="chip canon">ACTIVE</span>
              <span class="chip">${escapeHtml(q.worldId)}</span>
              <span class="mono sm">${escapeHtml(q.id)}</span>
            </div>
            <h3>${escapeHtml(q.title)}</h3>
            <div class="sm">
              Hero: <a href="${escapeHtml(buildPageHref("graph.html", { entity: q.heroId }))}" style="color:inherit;font-weight:700">${escapeHtml(q.heroName)}</a>
              · Place: <a href="${escapeHtml(buildPageHref("graph.html", { entity: q.placeId }))}" style="color:inherit;font-weight:700">${escapeHtml(q.placeName)}</a>
            </div>
            <div class="quest-outcome">
              <input type="text" data-outcome-for="${escapeHtml(q.id)}" placeholder="Outcome note (e.g. Victory achieved!)" value="Victory achieved!">
              <button type="button" class="btn blk" data-complete-quest="${escapeHtml(q.id)}" style="box-shadow:none;padding:8px 14px;font-size:13px">✓ Complete Quest</button>
            </div>
          </div>
        `
        )
        .join("") || '<div class="quest-card"><p class="sm" style="margin:0">No active quests yet. Post the first Canon-gated quest on the right!</p></div>';

    completedEl.innerHTML =
      questsState.completed
        .map(
          (q) => `
          <div class="quest-card">
            <div>
              <span class="chip">COMPLETED</span>
              <span class="mono sm">${escapeHtml(q.id)}</span>
            </div>
            <h3>${escapeHtml(q.title)}</h3>
            <div class="sm">
              Hero: <b>${escapeHtml(q.heroName)}</b> · Place: <b>${escapeHtml(q.placeName)}</b>
            </div>
            <p class="sm" style="margin:8px 0 0">Outcome: ${escapeHtml(q.outcome)}</p>
          </div>
        `
        )
        .join("") || '<div class="quest-card"><p class="sm" style="margin:0">No completed quests yet.</p></div>';

    activeEl.querySelectorAll("[data-complete-quest]").forEach((btn) => {
      btn.onclick = async () => {
        const questID = btn.getAttribute("data-complete-quest");
        const inp = activeEl.querySelector(`[data-outcome-for="${CSS.escape(questID)}"]`);
        const note = (inp && inp.value.trim()) || "Quest completed!";
        const fallback = getTxHelpUrl(config.questsRealmPath, "CompleteQuest", { questID, outcomeNote: note });
        const res = await window.LoreweaveWallet.callRealm(
          config.questsRealmPath,
          "CompleteQuest",
          [questID, note],
          `Loreweave CompleteQuest ${questID}`,
          fallback
        );
        if (res.ok) refreshAfterTx();
      };
    });
  }

  function syncQuestSelectors() {
    if (!$("#quests-section")) return;
    const wSel = $("#cq-world");
    const hSel = $("#cq-hero");
    const pSel = $("#cq-place");
    if (!wSel || !hSel || !pSel) return;

    const prevW = wSel.value;
    wSel.innerHTML = state.worlds
      .map((w) => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)}</option>`)
      .join("");
    if (prevW && state.worlds.some((w) => w.id === prevW)) wSel.value = prevW;

    const wid = wSel.value || (state.worlds[0] && state.worlds[0].id) || "";
    const chars = state.entities.filter((e) => e.world_id === wid && (e.type || "").toLowerCase() === "character");
    const places = state.entities.filter((e) => e.world_id === wid && (e.type || "").toLowerCase() === "place");

    // Sort Canon first
    chars.sort((a, b) => Number(Boolean(b.is_canon)) - Number(Boolean(a.is_canon)));
    places.sort((a, b) => Number(Boolean(b.is_canon)) - Number(Boolean(a.is_canon)));

    const prevH = hSel.value;
    const prevP = pSel.value;

    hSel.innerHTML =
      chars
        .map((c) => `<option value="${escapeHtml(c.id)}">${c.is_canon ? "★ CANON" : "DRAFT (rejected)"} — ${escapeHtml(c.name)}</option>`)
        .join("") || '<option value="">No characters in this world</option>';
    if (prevH && chars.some((c) => c.id === prevH)) hSel.value = prevH;

    pSel.innerHTML =
      places
        .map((p) => `<option value="${escapeHtml(p.id)}">${p.is_canon ? "★ CANON" : "DRAFT (rejected)"} — ${escapeHtml(p.name)}</option>`)
        .join("") || '<option value="">No places in this world</option>';
    if (prevP && places.some((p) => p.id === prevP)) pSel.value = prevP;

    updateQuestCanonCheck();
  }

  function updateQuestCanonCheck() {
    const checkEl = $("#cq-canon-check");
    const fb = $("#cq-gnoweb-fallback");
    const hero = byId(($("#cq-hero") && $("#cq-hero").value) || "");
    const place = byId(($("#cq-place") && $("#cq-place").value) || "");

    if (checkEl) {
      if (!hero || !place) {
        checkEl.textContent = "Select a Canon Character and Canon Place from the same world.";
      } else if (hero.is_canon && place.is_canon) {
        checkEl.textContent = `✓ Both ${hero.name} & ${place.name} are LOCKED CANON — eligible on-chain!`;
      } else {
        checkEl.textContent = `⚠ Draft selected: loreweave_quests enforces IsCanon() on-chain and will reject non-Canon entities.`;
      }
    }

    if (fb) {
      fb.href = getTxHelpUrl(config.questsRealmPath, "CreateQuest", {
        title: ($("#cq-title") && $("#cq-title").value) || "",
        description: ($("#cq-desc") && $("#cq-desc").value) || "",
        heroID: hero ? hero.id : "",
        placeID: place ? place.id : ""
      });
    }
  }

  function initQuests() {
    if (!$("#quests-section")) return;

    const wSel = $("#cq-world");
    if (wSel) wSel.onchange = () => syncQuestSelectors();
    ["#cq-hero", "#cq-place", "#cq-title", "#cq-desc"].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener("input", updateQuestCanonCheck);
    });

    const form = $("#form-create-quest");
    if (form) {
      form.onsubmit = async (ev) => {
        ev.preventDefault();
        const title = $("#cq-title").value.trim();
        const description = $("#cq-desc").value.trim();
        const heroID = $("#cq-hero").value;
        const placeID = $("#cq-place").value;
        if (!title || !description || !heroID || !placeID) return;

        const fallback = $("#cq-gnoweb-fallback").href;
        const res = await window.LoreweaveWallet.callRealm(
          config.questsRealmPath,
          "CreateQuest",
          [title, description, heroID, placeID],
          `Loreweave CreateQuest ${title}`,
          fallback
        );
        if (res.ok) {
          form.reset();
          refreshAfterTx();
        }
      };
    }
    renderQuests();
  }

  // =========================================================================
  // Live On-Chain Data Loader
  // =========================================================================
  async function loadLiveChainData() {
    const needsGraph = Boolean(
      $("#graph") || $("#insp") || $("#grid") || $("#tl") || $("#stat-worlds") || $("#worlds") || $("#studio") || $("#quests-section")
    );
    const needsLeaderboard = Boolean($("#lb-t"));
    const needsQuests = Boolean($("#quests-section"));

    const tasks = [];
    if (needsGraph) tasks.push(queryRender("json").then((v) => ({ kind: "json", value: v })));
    if (needsLeaderboard) tasks.push(queryRender("leaderboard").then((v) => ({ kind: "lb", value: v })));
    if (needsQuests) tasks.push(queryRenderFor(config.questsRealmPath, "").then((v) => ({ kind: "quests", value: v })));
    if (tasks.length === 0) return;

    const results = await Promise.allSettled(tasks);
    let updated = false;

    for (const r of results) {
      if (r.status !== "fulfilled") continue;
      if (r.value.kind === "json") {
        try {
          const parsed = JSON.parse(r.value.value);
          if (Array.isArray(parsed.worlds) && parsed.worlds.length > 0) {
            state.worlds = parsed.worlds;
          }
          if (Array.isArray(parsed.entities)) {
            state.entities = parsed.entities;
          }
          if (Array.isArray(parsed.relations)) {
            state.relations = parsed.relations;
          }
          state.isLive = true;
          updated = true;

          if (state.w !== "all" && !state.worlds.some((w) => w.id === state.w)) {
            state.w = "all";
          }
        } catch (err) {
          console.warn("Failed to parse live graph JSON; keeping fallback snapshot.", err);
        }
      } else if (r.value.kind === "lb") {
        const parsedRows = parseLeaderboardMarkdown(r.value.value);
        if (parsedRows.length > 0) {
          state.leaderboard = parsedRows;
          renderLeaderboard();
          state.isLive = true;
          updated = true;
        }
      } else if (r.value.kind === "quests") {
        const parsedQ = parseQuestsMarkdown(r.value.value);
        questsState.active = parsedQ.active;
        questsState.completed = parsedQ.completed;
        questsState.loaded = true;
        renderQuests();
        state.isLive = true;
        updated = true;
      }
    }

    if (updated) {
      const lbNote = $("#lb-note");
      if (lbNote) lbNote.textContent = "Live on-chain rankings";
      const footer = $("#footer-note");
      if (footer) {
        footer.textContent = `Loreweave · Gnome Tavern Hackathon · Live on Gno.land (${isLocalRpc ? "local gnodev" : "Onyx Testnet"}).`;
      }
      draw();
    }
  }

  // =========================================================================
  // Shared Navigation & Event Bindings
  // =========================================================================
  function wireLinks() {
    document.querySelectorAll("a[data-nav]").forEach((a) => {
      const page = a.getAttribute("data-nav");
      if (page) a.href = buildPageHref(page);
    });

    const openRealmLink = $("#open-realm-link");
    if (openRealmLink) openRealmLink.href = getRealmBaseUrl();

    const coreRealmLink = $("#core-realm-link");
    if (coreRealmLink) coreRealmLink.href = getRealmBaseUrl();

    const questsRealmLink = $("#quests-realm-link");
    if (questsRealmLink) questsRealmLink.href = getRealmBaseUrl(config.questsRealmPath);

    const jsonRouteLink = $("#json-route-link");
    if (jsonRouteLink) jsonRouteLink.href = getGnowebRoute("json");

    const exportRouteLink = $("#export-route-link");
    if (exportRouteLink) exportRouteLink.href = getGnowebRoute("export");

    const createRouteLink = $("#create-route-link");
    if (createRouteLink) createRouteLink.href = getGnowebRoute("create");
  }

  function wireMobileNav() {
    const nav = $("nav");
    const toggle = $(".nav-toggle");
    if (!nav || !toggle) return;

    const setOpen = (open) => {
      nav.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    };

    toggle.addEventListener("click", () => {
      setOpen(!nav.classList.contains("nav-open"));
    });

    document.addEventListener("click", (ev) => {
      if (nav.classList.contains("nav-open") && !nav.contains(ev.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && nav.classList.contains("nav-open")) {
        setOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && nav.classList.contains("nav-open")) {
        setOpen(false);
      }
    });
  }

  wireLinks();
  wireMobileNav();

  if (window.LoreweaveWallet) {
    window.LoreweaveWallet.onChange(() => {
      insp();
    });
  }

  const qInput = $("#q");
  if (qInput) {
    qInput.oninput = (e) => {
      state.q = e.target.value.toLowerCase();
      draw();
    };
  }

  const coInput = $("#co");
  if (coInput) {
    coInput.onchange = (e) => {
      state.co = e.target.checked;
      draw();
    };
  }

  const lbInput = $("#lb");
  if (lbInput) {
    lbInput.onchange = (e) => {
      state.lb = e.target.checked;
      draw();
    };
  }

  initStudio();
  initQuests();
  renderLeaderboard();
  draw();
  loadLiveChainData();
})();
