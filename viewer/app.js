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

  async function queryRender(renderPath) {
    const fullQuery = `${config.realmPath}:${renderPath}`;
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

    const renderRelBtn = (r, targetId, dir) => {
      const target = byId(targetId);
      if (!target) return "";
      const label = escapeHtml(formatRelType(r.relation_type));
      const targetName = escapeHtml(target.name);
      return `<button class="rel" data-id="${escapeHtml(target.id)}">${dir === "o" ? "" : "← "}<b>${label}</b> ${dir === "o" ? "→" : ""} ${targetName}</button>`;
    };

    const relHtml =
      out.map((r) => renderRelBtn(r, r.to_id, "o")).join("") +
      inn.map((r) => renderRelBtn(r, r.from_id, "i")).join("");

    el.innerHTML = `
      <div style="display:flex;gap:12px;align-items:center">
        ${ico(e.type)}
        <div>
          <span class="chip ${e.is_canon ? "canon" : "draft"}">${e.is_canon ? "CANON" : "DRAFT"}</span>
          <span class="chip">${escapeHtml(e.type)}</span>
        </div>
      </div>
      <h3>${escapeHtml(e.name)}</h3>
      <div class="sm">${escapeHtml(wname(e.world_id))} · <span class="mono">${escapeHtml(e.id)}</span> <button class="chip" id="cp" style="cursor:pointer">copy id</button></div>
      <p>${escapeHtml(e.description || "No description provided.")}${e.year ? ` <span class="mono sm">(${escapeHtml(e.year)})</span>` : ""}</p>
      <div class="mono sm">CANON CONSENSUS</div>
      <div class="bar q" title="quorum"><i style="width:${prog}%"></i></div>
      <div class="sm">${tot}/${quorum} votes for quorum</div>
      <div class="bar"><i style="width:${appr}%"></i></div>
      <div class="sm">${up} up · ${down} down · ${appr}% approval (needs ${approvalPct}%)</div>
      ${e.is_canon ? '<div class="sm"><b>Locked.</b> Canon cannot be edited by its creator.</div>' : ""}
      <div class="row">
        <a class="btn" href="${escapeHtml(getVoteUrl(e.id, 1))}" target="_blank" rel="noopener">▲ Upvote</a>
        <a class="btn" href="${escapeHtml(getVoteUrl(e.id, -1))}" target="_blank" rel="noopener">▼ Downvote</a>
        <a class="btn" href="${escapeHtml(getGnowebRoute(`context/${encodeURIComponent(e.id)}`))}" target="_blank" rel="noopener">AI context</a>
      </div>
      <div class="mono sm">RELATIONS</div>
      ${relHtml || '<div class="sm">No relations yet.</div>'}
    `;

    el.querySelectorAll(".rel").forEach((b) => {
      b.onclick = () => {
        state.sel = b.dataset.id;
        draw();
      };
    });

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
  }

  // =========================================================================
  // Live On-Chain Data Loader
  // =========================================================================
  async function loadLiveChainData() {
    const needsGraph = Boolean(
      $("#graph") || $("#insp") || $("#grid") || $("#tl") || $("#stat-worlds") || $("#worlds")
    );
    const needsLeaderboard = Boolean($("#lb-t"));

    const tasks = [];
    if (needsGraph) tasks.push(queryRender("json").then((v) => ({ kind: "json", value: v })));
    if (needsLeaderboard) tasks.push(queryRender("leaderboard").then((v) => ({ kind: "lb", value: v })));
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

  renderLeaderboard();
  draw();
  loadLiveChainData();
})();
