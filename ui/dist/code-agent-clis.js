function je({ apiUrl: e, fetchImpl: c = fetch }) {
  async function y() {
    const g = await c(e("/clis"));
    if (!g.ok) throw new Error(`GET /clis -> ${g.status}`);
    const h = await g.json();
    return Array.isArray(h) ? h : [];
  }
  async function j(g) {
    const h = await c(e("/build-command"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(g || {})
    });
    if (!h.ok) throw new Error(`POST /build-command -> ${h.status}`);
    return h.json();
  }
  async function E(g, { limit: h, before: T, beforeId: F, origin: M, job: k, signal: H } = {}) {
    var S, X;
    let p = `type=${encodeURIComponent(g)}`;
    h != null && (p += `&limit=${encodeURIComponent(h)}`), T != null && (p += `&before=${encodeURIComponent(T)}`), F != null && (p += `&before_id=${encodeURIComponent(F)}`), M != null && (p += `&origin=${encodeURIComponent(M)}`), k != null && (p += `&job=${encodeURIComponent(k)}`);
    const P = await c(e(`/agent-sessions?${p}`), H ? { signal: H } : void 0);
    if (!P.ok) throw new Error(`GET /agent-sessions -> ${P.status}`);
    const m = await P.json();
    if (h == null && M == null && k == null && F == null) return Array.isArray(m) ? m : [];
    const J = (m == null ? void 0 : m.counts) || {}, U = (ie) => typeof ie == "number" ? ie : 0;
    return {
      sessions: Array.isArray(m == null ? void 0 : m.sessions) ? m.sessions : [],
      total: typeof (m == null ? void 0 : m.total) == "number" ? m.total : 0,
      hasMore: !!(m != null && m.has_more),
      counts: { mine: U(J.mine), automated: U(J.automated), unknown: U(J.unknown), all: U(J.all) },
      index: { done: U((S = m == null ? void 0 : m.index) == null ? void 0 : S.done), total: U((X = m == null ? void 0 : m.index) == null ? void 0 : X.total) }
    };
  }
  async function R(g, { origin: h = "automated", signal: T } = {}) {
    var H, p;
    const F = `type=${encodeURIComponent(g)}&origin=${encodeURIComponent(h)}`, M = await c(e(`/agent-sessions/groups?${F}`), T ? { signal: T } : void 0);
    if (!M.ok) throw new Error(`GET /agent-sessions/groups -> ${M.status}`);
    const k = await M.json();
    return {
      groups: Array.isArray(k == null ? void 0 : k.groups) ? k.groups : [],
      index: { done: ((H = k == null ? void 0 : k.index) == null ? void 0 : H.done) || 0, total: ((p = k == null ? void 0 : k.index) == null ? void 0 : p.total) || 0 }
    };
  }
  async function d(g, h, { restore: T = !1 } = {}) {
    const F = `type=${encodeURIComponent(g)}${T ? "&restore=1" : ""}`, M = await c(e(`/agent-sessions/${encodeURIComponent(h)}?${F}`), {
      method: "DELETE"
    });
    if (!M.ok) throw new Error(`DELETE /agent-sessions/${h} -> ${M.status}`);
    return M.json();
  }
  return { listClis: y, buildCommand: j, listSessions: E, listGroups: R, hideSession: d };
}
const he = {
  type: "antigravity",
  label: "Antigravity",
  command: "agy",
  color: "#4285f4",
  icon: "antigravity",
  insecureFlag: "--dangerously-skip-permissions",
  supportsInsecure: !0,
  resumeFlag: "--conversation",
  resumeSubcommand: null,
  supportsSessionId: !1,
  defaultInsecureOnCreate: !1
}, ge = {
  type: "opencode",
  label: "OpenCode",
  command: "opencode",
  color: "#14b8a6",
  icon: "opencode",
  insecureFlag: "--auto",
  supportsInsecure: !0,
  resumeFlag: "--session",
  resumeSubcommand: null,
  supportsSessionId: !1,
  defaultInsecureOnCreate: !1
}, Ne = [
  {
    type: "claude",
    label: "Claude",
    command: "claude",
    color: "#d97706",
    icon: "bolt",
    insecureFlag: "--dangerously-skip-permissions",
    supportsInsecure: !0,
    resumeFlag: "--resume",
    resumeSubcommand: null,
    supportsSessionId: !0,
    defaultInsecureOnCreate: !0
  },
  {
    type: "codex",
    label: "Codex",
    command: "codex",
    color: "#0ea5e9",
    icon: "codex",
    insecureFlag: "--dangerously-bypass-approvals-and-sandbox",
    supportsInsecure: !0,
    resumeFlag: null,
    resumeSubcommand: "resume",
    supportsSessionId: !1,
    defaultInsecureOnCreate: !1
  },
  {
    type: "copilot",
    label: "Copilot",
    command: "copilot",
    color: "#2ea043",
    icon: "copilot",
    insecureFlag: "--allow-all",
    supportsInsecure: !0,
    resumeFlag: "--resume",
    resumeSubcommand: null,
    supportsSessionId: !1,
    defaultInsecureOnCreate: !1
  },
  {
    type: "cursor",
    label: "Cursor",
    command: "cursor-agent",
    color: "#7c3aed",
    icon: "cursor",
    insecureFlag: "--approve-mcps --yolo",
    supportsInsecure: !0,
    resumeFlag: "--resume",
    resumeSubcommand: null,
    supportsSessionId: !1,
    defaultInsecureOnCreate: !1
  },
  he,
  ge
], _e = new Map(Ne.map((e) => [e.type, e]));
function se(e) {
  return _e.get(e) || null;
}
function Ce(e = []) {
  const c = (e || []).filter((y) => y && y.type && y.type !== "terminal").map((y) => {
    const j = _e.get(y.type);
    return j ? { ...j, ...y } : y;
  });
  for (const y of [he, ge])
    c.some((j) => j.type === y.type) || c.push({ ...y });
  return c;
}
function Le(e) {
  if (e === "gemini") return !0;
  const c = se(e);
  return !!(c && c.supportsInsecure && c.insecureFlag);
}
function Fe(e, c = !1) {
  return c ? "Insecure mode ON — click to disable" : e === "codex" ? "Click to enable insecure mode (--dangerously-bypass-approvals-and-sandbox)" : e === "gemini" ? "Click to enable insecure mode (--yolo — auto-approve all tools)" : e === "cursor" ? "Click to enable insecure mode (--approve-mcps --yolo)" : e === "copilot" ? "Click to enable insecure mode (--allow-all)" : e === "antigravity" ? "Click to enable insecure mode (--dangerously-skip-permissions)" : e === "opencode" ? "Click to enable insecure mode (--auto — auto-approve permissions not explicitly denied)" : "Click to enable insecure mode (skip all permission checks)";
}
function ke() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `sess-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}
function pe(e, c = null, y = !1, j = null, E = null, R = null) {
  if (e === "gemini") {
    let h = "gemini";
    if (c)
      h += ` --resume ${c}`;
    else {
      const T = E || ke();
      h += ` --session-id ${T}`;
    }
    return y && (h += " --yolo"), h;
  }
  const d = se(e);
  if (!d)
    return R || e;
  let g = R || d.command;
  if (c)
    d.resumeSubcommand ? g += ` ${d.resumeSubcommand} ${c}` : d.resumeFlag && (g += ` ${d.resumeFlag} ${c}`);
  else if (d.supportsSessionId) {
    const h = E || ke();
    g += ` --session-id ${h}`;
  }
  return y && d.insecureFlag && (g += ` ${d.insecureFlag}`), g;
}
const Pe = "code-agent-clis", fe = /* @__PURE__ */ new Set(["claude", "codex", "copilot", "cursor", "antigravity", "opencode"]), Ue = 50;
function Be(e) {
  const c = je({
    apiUrl: e.app.apiUrl,
    fetchImpl: e.sdk.api.fetch
  });
  function y() {
    return typeof window < "u" && window.__awTerminal ? window.__awTerminal : {
      async createTerminal(t) {
        return (await e.sdk.api.fetch("/api/terminals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(t || {})
        })).json();
      },
      async restartTerminal(t, s) {
        return (await e.sdk.api.fetch(`/api/terminals/${encodeURIComponent(t)}/restart`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(s || {})
        })).json();
      },
      openTerminal(t) {
        return typeof window < "u" && window.__awOpenTerminal ? (window.__awOpenTerminal(t), !0) : !1;
      }
    };
  }
  async function j(t, s = null, o = null, a = {}) {
    var x;
    const r = (a.aiAgents || []).find((W) => W.type === t) || se(t) || (t === "antigravity" ? { label: "Antigravity", command: "agy" } : null), v = (r == null ? void 0 : r.label) || t, N = typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : `sess-${Date.now()}`;
    let u, _;
    if (s)
      u = o ? o.length > 60 ? o.slice(0, 57) + "…" : o : v, _ = pe(t, s, !!a.isInsecure, u, null, r == null ? void 0 : r.command);
    else {
      u = `${v} - ${N.slice(-4)}`;
      const W = a.isInsecure !== void 0 ? !!a.isInsecure : !!((x = se(t)) != null && x.defaultInsecureOnCreate);
      _ = pe(t, null, W, u, N, r == null ? void 0 : r.command);
    }
    const O = y(), B = await O.createTerminal({ name: u, command: _, type: t });
    return B != null && B.id && a.openWindow !== !1 && O.openTerminal(B.id), { ...B, name: u, command: _, agentSessionId: s || N };
  }
  if (typeof window < "u") {
    const t = {
      slug: Pe,
      clis: Ne,
      antigravityAgent: he,
      opencodeAgent: ge,
      getCli: se,
      withManagedAgentClis: Ce,
      supportsInsecureMode: Le,
      getInsecureTooltip: Fe,
      buildAgentCommand: pe,
      launchAgentTerminal: j,
      listClis: c.listClis,
      buildCommandRemote: c.buildCommand,
      listSessions: c.listSessions,
      listGroups: c.listGroups,
      hideSession: c.hideSession
    };
    window.__awCodeAgentClis = t, window.dispatchEvent(new CustomEvent("aw-code-agent-clis-ready", { detail: t })), typeof e.onDispose == "function" && e.onDispose(() => {
      window.__awCodeAgentClis === t && delete window.__awCodeAgentClis;
    });
  }
  const { useState: E, useRef: R, useCallback: d, useEffect: g } = e.React, { createPortal: h } = e.ReactDOM, T = {
    bolt: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "currentColor", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15v-4H7l5-8v4h4l-5 8z" })),
    copilot: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "currentColor", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" })),
    cursor: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "currentColor", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M4 0l16 12.279-6.985 1.205 2.854 10.516L4 0z" })),
    codex: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M12 3l7.5 4.25v8.5L12 20l-7.5-4.25v-8.5L12 3z" }), /* @__PURE__ */ e.h("path", { d: "M8.5 9.5L12 7.5l3.5 2v5L12 16.5l-3.5-2v-5z" })),
    opencode: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M8 7l-5 5 5 5" }), /* @__PURE__ */ e.h("path", { d: "M16 7l5 5-5 5" })),
    antigravity: () => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ e.h("path", { d: "M12 2.5c.7 5.3 4.2 8.8 9.5 9.5-5.3.7-8.8 4.2-9.5 9.5-.7-5.3-4.2-8.8-9.5-9.5 5.3-.7 8.8-4.2 9.5-9.5Z", fill: "#4285F4" }), /* @__PURE__ */ e.h("path", { d: "M12 2.5c.7 5.3 4.2 8.8 9.5 9.5H12V2.5Z", fill: "#34A853" }), /* @__PURE__ */ e.h("path", { d: "M12 12h9.5c-5.3.7-8.8 4.2-9.5 9.5V12Z", fill: "#FBBC04" }), /* @__PURE__ */ e.h("path", { d: "M2.5 12H12v9.5c-.7-5.3-4.2-8.8-9.5-9.5Z", fill: "#EA4335" }))
  };
  function F({ iconName: t, color: s }) {
    const o = T[t];
    return o ? o(s) : /* @__PURE__ */ e.h(
      "span",
      {
        className: "w-3 h-3 shrink-0 rounded-sm text-[8px] font-bold flex items-center justify-center leading-none",
        style: { backgroundColor: s || "#888", color: "#fff" }
      },
      (t || "?")[0].toUpperCase()
    );
  }
  const M = 8e3, k = 4e3, H = [["mine", "Mine"], ["automated", "Automated"], ["all", "All"]], p = { entries: {}, meta: {}, version: 0, listeners: /* @__PURE__ */ new Set() }, P = () => {
    p.version += 1, p.listeners.forEach((t) => t());
  }, m = (t, s, o) => `${t}|${s}|${o ?? ""}`, Q = (t) => p.entries[t] || (p.entries[t] = { status: "idle", error: null, at: 0, inflight: !1 });
  function J(t) {
    const s = typeof AbortController < "u" ? new AbortController() : null;
    let o;
    const a = new Promise((b, r) => {
      o = setTimeout(() => {
        s == null || s.abort(), r(new Error("Timed out"));
      }, M);
    });
    return Promise.race([t(s == null ? void 0 : s.signal), a]).finally(() => clearTimeout(o));
  }
  async function U(t) {
    try {
      return await J(t);
    } catch {
      return J(t);
    }
  }
  async function S(t, s, o, { more: a = !1, force: b = !1 } = {}) {
    var N;
    const r = Q(m(t, s, o));
    if (r.inflight || !a && !b && r.status === "ok" && Date.now() - r.at < k) return;
    const v = a && ((N = r.sessions) != null && N.length) ? r.sessions[r.sessions.length - 1] : null;
    r.inflight = !0, r.status = r.sessions ? "refreshing" : "loading", r.error = null, P();
    try {
      const u = await U((_) => c.listSessions(t, {
        limit: Ue,
        origin: s,
        job: o,
        signal: _,
        ...v ? { before: v.updated_at, beforeId: v.session_id } : {}
      }));
      if (a && r.sessions) {
        const _ = new Set(r.sessions.map((O) => O.session_id));
        r.sessions = [...r.sessions, ...u.sessions.filter((O) => !_.has(O.session_id))];
      } else
        r.sessions = u.sessions;
      r.total = u.total, r.hasMore = u.hasMore, r.status = "ok", r.at = Date.now(), p.meta[t] = { counts: u.counts, index: u.index };
    } catch (u) {
      r.status = "error", r.error = (u == null ? void 0 : u.message) || "Failed to load";
    } finally {
      r.inflight = !1, P();
    }
  }
  async function X(t, { force: s = !1 } = {}) {
    const o = Q(`${t}|groups`);
    if (!o.inflight && !(!s && o.status === "ok" && Date.now() - o.at < k)) {
      o.inflight = !0, o.status = o.groups ? "refreshing" : "loading", o.error = null, P();
      try {
        const a = await U((b) => c.listGroups(t, { origin: "automated", signal: b }));
        o.groups = a.groups, o.status = "ok", o.at = Date.now(), p.meta[t] = { ...p.meta[t] || {}, index: a.index };
      } catch (a) {
        o.status = "error", o.error = (a == null ? void 0 : a.message) || "Failed to load";
      } finally {
        o.inflight = !1, P();
      }
    }
  }
  function ie(t) {
    fe.has(t) && S(t, "mine", null);
  }
  function Se(t, s) {
    Object.keys(p.entries).forEach((a) => {
      const b = p.entries[a];
      if (!a.startsWith(`${t}|`) || !b.sessions) return;
      const r = b.sessions.length;
      b.sessions = b.sessions.filter((v) => v.session_id !== s), b.sessions.length !== r && (b.total = Math.max(0, (b.total || 0) - 1)), b.at = 0;
    });
    const o = p.meta[t];
    o != null && o.counts && (o.counts = Object.fromEntries(Object.entries(o.counts).map(([a, b]) => [a, a === "unknown" ? b : Math.max(0, b - 1)]))), P();
  }
  function $e() {
    const [, t] = E(0);
    g(() => {
      const s = () => t((o) => o + 1);
      return p.listeners.add(s), () => p.listeners.delete(s);
    }, []);
  }
  const K = (t) => typeof t == "number" ? t.toLocaleString() : "…";
  function ce() {
    return /* @__PURE__ */ e.h("div", { "aria-busy": "true", "aria-label": "Loading sessions" }, [0, 1, 2, 3, 4].map((t) => /* @__PURE__ */ e.h("div", { key: t, className: "px-3 py-2 border-b border-[var(--color-border)] animate-pulse" }, /* @__PURE__ */ e.h("div", { className: "h-3 rounded bg-white/10", style: { width: `${70 - t * 8}%` } }), /* @__PURE__ */ e.h("div", { className: "h-2 rounded bg-white/5 mt-1.5", style: { width: "45%" } }))));
  }
  function ee({ message: t, onRetry: s }) {
    return /* @__PURE__ */ e.h("div", { className: "px-3 py-3 text-xs flex items-center gap-2 min-w-0" }, /* @__PURE__ */ e.h("span", { className: "text-[var(--color-danger)] truncate min-w-0 flex-1" }, "Couldn't load sessions (", t, ")"), /* @__PURE__ */ e.h(
      "button",
      {
        onClick: (o) => {
          o.stopPropagation(), s();
        },
        className: "shrink-0 px-2 py-0.5 rounded border border-[var(--color-border)] text-[var(--color-accent)] hover:bg-white/5"
      },
      "Retry"
    ));
  }
  function Ie({
    launcher: t,
    runningAgentSessionMap: s,
    liveAgentSessions: o,
    onLaunch: a,
    onResume: b,
    onOpenRunningAgentSession: r,
    onFlyoutEnter: v,
    onFlyoutLeave: N
  }) {
    $e();
    const [u, _] = E(!1), [O, B] = E({ top: 0, left: 0, width: 320 }), [x, W] = E("mine"), [V, te] = E({}), ae = R(null), ne = R(null), Z = R(!1), l = t.key, f = fe.has(l), $ = d(() => {
      Z.current || (Z.current = !0, v == null || v());
    }, [v]), A = d(() => {
      Z.current && (Z.current = !1, N == null || N());
    }, [N]), G = d(() => {
      clearTimeout(ne.current);
    }, []), xe = d(() => {
      G(), ne.current = setTimeout(() => {
        _(!1), A();
      }, 150);
    }, [G, A]);
    g(() => () => {
      clearTimeout(ne.current), A();
    }, [A]);
    const le = d(() => {
      G(), _(!1), A();
    }, [G, A]), ue = d((n) => {
      x === "automated" ? (X(l, { force: n }), Object.keys(V).forEach((i) => {
        V[i] && S(l, "automated", i, { force: n });
      })) : S(l, x, null, { force: n });
    }, [l, x, V]), Oe = d(() => {
      var i;
      if (!f) return;
      G();
      const n = (i = ae.current) == null ? void 0 : i.getBoundingClientRect();
      if (n) {
        const w = typeof window < "u" ? window.innerWidth : 1024, C = Math.max(200, Math.min(320, w - 16)), L = Math.max(8, Math.min(n.right + 4, w - C - 8));
        B({ top: n.top, left: L, width: C });
      }
      u || (W("mine"), te({})), _(!0), $(), S(l, "mine", null);
    }, [f, G, $, u, l]);
    g(() => {
      u && ue(!1);
    }, [u, x]);
    const D = p.meta[l], oe = !!D && D.index.total > 0 && D.index.done < D.index.total;
    g(() => {
      if (!u || !oe) return;
      const n = setInterval(() => ue(!0), 2500);
      return () => clearInterval(n);
    }, [u, oe, ue]);
    const I = x === "automated" ? null : Q(m(l, x, null)), Ee = Q(`${l}|groups`), Re = d((n) => {
      if (!I || !I.hasMore || I.inflight) return;
      const i = n.currentTarget;
      i.scrollHeight - i.scrollTop - i.clientHeight < 120 && S(l, x, null, { more: !0 });
    }, [I, l, x]), we = (n) => [...n].sort((i, w) => {
      const C = !!s[`${l}:${i.session_id}`], L = !!s[`${l}:${w.session_id}`];
      if (C !== L) return C ? -1 : 1;
      const q = (i.updated_at || i.created_at || 0) * 1e3, Y = (w.updated_at || w.created_at || 0) * 1e3;
      return q !== Y ? Y - q : (i.name || "(untitled)").toLowerCase().localeCompare((w.name || "(untitled)").toLowerCase());
    }), be = /* @__PURE__ */ new Set();
    Object.keys(p.entries).forEach((n) => {
      n.startsWith(`${l}|`) && (p.entries[n].sessions || []).forEach((i) => be.add(i.session_id));
    });
    const de = x === "automated" ? [] : (o || []).filter(
      (n) => n.type === l && n.alive && (!n.agent_session_id || !be.has(n.agent_session_id))
    ), ve = (n) => {
      const i = n.session_id ? `${n.session_id.slice(0, 8)}-${n.session_id.slice(9, 13)}…` : "", w = n.name || i || "(untitled)";
      let C = "";
      const L = n.updated_at ? new Date(n.updated_at * 1e3) : n.created_at ? new Date(n.created_at * 1e3) : null;
      L && !isNaN(L) && (C = `${L.toLocaleDateString()} ${L.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      const q = [i, C].filter(Boolean).join(" · "), Y = s[`${l}:${n.session_id}`], Ae = (me) => {
        me.stopPropagation(), Se(l, n.session_id), c.hideSession(l, n.session_id).catch(() => {
        });
      };
      return /* @__PURE__ */ e.h(
        "div",
        {
          key: n.session_id,
          className: "group relative w-full min-w-0 hover:bg-white/5 transition-colors border-b border-[var(--color-border)] last:border-0"
        },
        /* @__PURE__ */ e.h(
          "button",
          {
            onClick: (me) => {
              me.stopPropagation(), le(), Y ? r(Y) : b(l, n.session_id, w);
            },
            className: "w-full min-w-0 text-left px-3 py-2 pr-9",
            title: `${Y ? "Open" : "Resume"} "${w}" (${n.session_id})`
          },
          /* @__PURE__ */ e.h("div", { className: "text-xs font-medium text-[var(--color-text-primary)] truncate flex items-center gap-2 min-w-0" }, Y && /* @__PURE__ */ e.h("span", { className: "w-2 h-2 rounded-full bg-emerald-400 shrink-0" }), /* @__PURE__ */ e.h("span", { className: "truncate min-w-0" }, w)),
          /* @__PURE__ */ e.h("div", { className: "text-[10px] text-[var(--color-text-muted)] mt-0.5 truncate" }, q)
        ),
        /* @__PURE__ */ e.h(
          "button",
          {
            onClick: Ae,
            className: "absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--color-danger)]/20 text-[var(--color-text-muted)] hover:text-[var(--color-danger)] transition-opacity cursor-pointer",
            title: "Hide from picker (transcript kept on disk)"
          },
          /* @__PURE__ */ e.h("svg", { className: "w-3 h-3", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" }, /* @__PURE__ */ e.h("polyline", { points: "3 6 5 6 21 6" }), /* @__PURE__ */ e.h("path", { d: "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" }), /* @__PURE__ */ e.h("path", { d: "M10 11v6M14 11v6" }), /* @__PURE__ */ e.h("path", { d: "M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" }))
        )
      );
    }, ye = (n, i) => {
      var w;
      return n.hasMore && /* @__PURE__ */ e.h(
        "button",
        {
          onClick: (C) => {
            C.stopPropagation(), i();
          },
          disabled: n.inflight,
          className: "w-full text-left px-3 py-2 text-xs text-[var(--color-text-muted)] hover:bg-white/5 disabled:opacity-60"
        },
        n.inflight ? "Loading…" : `Load more (${Math.max(0, (n.total || 0) - (((w = n.sessions) == null ? void 0 : w.length) || 0))} remaining)`
      );
    };
    let z;
    if (x === "automated") {
      const n = Ee;
      !n.groups && n.status === "error" ? z = /* @__PURE__ */ e.h(ee, { message: n.error, onRetry: () => X(l, { force: !0 }) }) : n.groups ? n.groups.length === 0 ? z = /* @__PURE__ */ e.h("div", { className: "px-3 py-3 text-xs text-[var(--color-text-muted)]" }, oe ? "Still indexing sessions…" : "No automated sessions.") : z = /* @__PURE__ */ e.h(e.React.Fragment, null, n.status === "error" && /* @__PURE__ */ e.h(ee, { message: n.error, onRetry: () => X(l, { force: !0 }) }), n.groups.map((i) => {
        const w = !!V[i.job], C = w ? Q(m(l, "automated", i.job)) : null;
        return /* @__PURE__ */ e.h("div", { key: i.job, className: "border-b border-[var(--color-border)] last:border-0 min-w-0" }, /* @__PURE__ */ e.h(
          "button",
          {
            onClick: (L) => {
              L.stopPropagation(), te((q) => ({ ...q, [i.job]: !q[i.job] })), w || S(l, "automated", i.job, { force: !0 });
            },
            "aria-expanded": w,
            className: "w-full min-w-0 text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-white/5"
          },
          /* @__PURE__ */ e.h("span", { className: "text-[var(--color-text-muted)] shrink-0" }, w ? "▾" : "▸"),
          /* @__PURE__ */ e.h("span", { className: "truncate min-w-0 flex-1 text-[var(--color-text-primary)]" }, i.job),
          /* @__PURE__ */ e.h("span", { className: "shrink-0 text-[10px] text-[var(--color-text-muted)]" }, K(i.count))
        ), w && C && /* @__PURE__ */ e.h("div", { className: "pl-3 min-w-0" }, !C.sessions && C.status === "error" ? /* @__PURE__ */ e.h(ee, { message: C.error, onRetry: () => S(l, "automated", i.job, { force: !0 }) }) : C.sessions ? /* @__PURE__ */ e.h(e.React.Fragment, null, we(C.sessions).map(ve), ye(C, () => S(l, "automated", i.job, { more: !0 }))) : /* @__PURE__ */ e.h(ce, null)));
      })) : z = /* @__PURE__ */ e.h(ce, null);
    } else !I.sessions && I.status === "error" ? z = /* @__PURE__ */ e.h(ee, { message: I.error, onRetry: () => S(l, x, null, { force: !0 }) }) : I.sessions ? z = /* @__PURE__ */ e.h(e.React.Fragment, null, I.status === "error" && /* @__PURE__ */ e.h(ee, { message: I.error, onRetry: () => S(l, x, null, { force: !0 }) }), I.sessions.length === 0 && de.length === 0 && I.status !== "error" && /* @__PURE__ */ e.h("div", { className: "px-3 py-3 text-xs text-[var(--color-text-muted)]" }, oe ? "Still indexing sessions…" : x === "mine" ? "No sessions started from here yet." : "No previous sessions for this project."), we(I.sessions).map(ve), ye(I, () => S(l, x, null, { more: !0 }))) : z = de.length ? null : /* @__PURE__ */ e.h(ce, null);
    const re = D == null ? void 0 : D.counts, Te = re ? re[x] : void 0;
    return /* @__PURE__ */ e.h(e.React.Fragment, null, /* @__PURE__ */ e.h(
      "button",
      {
        ref: ae,
        onMouseEnter: Oe,
        onMouseLeave: xe,
        onClick: (n) => {
          n.stopPropagation(), le(), a();
        },
        className: "w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/[0.06] cursor-pointer text-left"
      },
      /* @__PURE__ */ e.h(F, { iconName: t.icon, color: t.color }),
      /* @__PURE__ */ e.h("span", { className: "flex-1 text-[13px] text-[var(--color-text-primary)]" }, t.label),
      f ? /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 text-[var(--color-text-muted)] opacity-60", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" }, /* @__PURE__ */ e.h("path", { d: "M9 6l6 6-6 6" })) : /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 text-[var(--color-accent)] opacity-60", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" }, /* @__PURE__ */ e.h("path", { d: "M12 5v14M5 12h14" }))
    ), u && f && h(
      /* @__PURE__ */ e.h(
        "div",
        {
          onMouseEnter: G,
          onMouseLeave: xe,
          onScroll: Re,
          className: "fixed bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg shadow-2xl shadow-black/60",
          style: {
            top: Math.max(8, O.top - 5),
            left: O.left,
            zIndex: 99999,
            width: O.width,
            maxWidth: "calc(100vw - 16px)",
            maxHeight: "70vh",
            overflowY: "auto",
            overflowX: "hidden"
          }
        },
        /* @__PURE__ */ e.h(
          "button",
          {
            onClick: (n) => {
              n.stopPropagation(), le(), a();
            },
            title: "New session",
            "aria-label": `Start new ${t.label} session`,
            className: "w-full text-left px-3 py-2 text-xs text-[var(--color-accent)] hover:bg-white/5 border-b border-[var(--color-border)] flex items-center gap-1.5 min-w-0"
          },
          /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" }, /* @__PURE__ */ e.h("path", { d: "M12 5v14M5 12h14" })),
          /* @__PURE__ */ e.h("span", { className: "font-medium truncate" }, "New Session"),
          /* @__PURE__ */ e.h("span", { className: "ml-auto shrink-0 text-[10px] text-[var(--color-text-muted)]" }, K(Te))
        ),
        /* @__PURE__ */ e.h("div", { role: "tablist", "aria-label": "Session origin", className: "flex border-b border-[var(--color-border)] text-[11px]" }, H.map(([n, i]) => /* @__PURE__ */ e.h(
          "button",
          {
            key: n,
            role: "tab",
            "aria-selected": x === n,
            onClick: (w) => {
              w.stopPropagation(), W(n);
            },
            className: `flex-1 min-w-0 px-2 py-1.5 truncate ${x === n ? "text-[var(--color-accent)] border-b-2 border-[var(--color-accent)]" : "text-[var(--color-text-muted)] hover:bg-white/5"}`
          },
          i,
          " ",
          /* @__PURE__ */ e.h("span", { className: "opacity-70" }, K(re == null ? void 0 : re[n]))
        ))),
        oe && /* @__PURE__ */ e.h("div", { className: "px-3 py-1 text-[10px] text-[var(--color-text-muted)]" }, "Indexing sessions… ", K(D.index.done), "/", K(D.index.total)),
        de.map((n) => /* @__PURE__ */ e.h(
          "div",
          {
            key: n.id,
            className: "group relative w-full min-w-0 hover:bg-white/5 transition-colors border-b border-[var(--color-border)] last:border-0"
          },
          /* @__PURE__ */ e.h(
            "button",
            {
              onClick: (i) => {
                i.stopPropagation(), le(), r(n.id);
              },
              className: "w-full min-w-0 text-left px-3 py-2 pr-9",
              title: `Open running session "${n.name}"`
            },
            /* @__PURE__ */ e.h("div", { className: "text-xs font-medium text-[var(--color-text-primary)] truncate flex items-center gap-2 min-w-0" }, /* @__PURE__ */ e.h("span", { className: "w-2 h-2 rounded-full bg-emerald-400 shrink-0" }), /* @__PURE__ */ e.h("span", { className: "truncate min-w-0" }, n.name)),
            /* @__PURE__ */ e.h("div", { className: "text-[10px] text-[var(--color-text-muted)] mt-0.5" }, "Running")
          )
        )),
        z
      ),
      document.body
    ));
  }
  function Me({
    aiAgents: t,
    agentSessions: s,
    onCreateAgent: o,
    onToggleAgent: a
  }) {
    const [b, r] = E(!1), v = R(null), N = R(0), u = R(!1), _ = d(() => {
      clearTimeout(v.current), v.current = setTimeout(() => {
        !u.current && N.current === 0 && r(!1);
      }, 150);
    }, []), O = d(() => {
      u.current = !0, clearTimeout(v.current), r(!0), fe.forEach(ie);
    }, []), B = d(() => {
      u.current = !1, _();
    }, [_]), x = d(() => {
      N.current += 1, clearTimeout(v.current);
    }, []), W = d(() => {
      N.current = Math.max(0, N.current - 1), N.current === 0 && !u.current && _();
    }, [_]);
    g(() => () => clearTimeout(v.current), []);
    const V = (s == null ? void 0 : s.length) || 0, te = d((f, $ = null, A = null) => {
      if (typeof o == "function") {
        o(f, $, A);
        return;
      }
      j(f, $, A, { aiAgents: t }).catch(() => {
      });
    }, [o, t]), ae = d((f) => {
      if (typeof a == "function") {
        a(f);
        return;
      }
      y().openTerminal(f);
    }, [a]), ne = Ce(t || []).map(($) => ({
      key: $.type,
      label: $.label || $.type,
      icon: $.icon,
      color: $.color,
      action: () => te($.type)
    })), Z = {};
    (s || []).forEach((f) => {
      f.type && f.agent_session_id && (Z[`${f.type}:${f.agent_session_id}`] = f.id);
    });
    const l = {
      runningAgentSessionMap: Z,
      liveAgentSessions: s,
      onOpenRunningAgentSession: (f) => {
        r(!1), ae(f);
      },
      onFlyoutEnter: x,
      onFlyoutLeave: W
    };
    return /* @__PURE__ */ e.h("div", { className: "relative", onMouseEnter: O, onMouseLeave: B }, /* @__PURE__ */ e.h(
      "button",
      {
        onClick: () => r((f) => !f),
        className: "px-3 py-1 text-xs rounded transition-colors cursor-pointer text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-white/5"
      },
      "Agents",
      V > 0 && /* @__PURE__ */ e.h("span", { className: "ml-1.5 inline-flex items-center justify-center min-w-[16px] h-[16px] rounded-full text-[9px] font-bold px-1 bg-[var(--color-accent)]/20 text-[var(--color-accent)]" }, V)
    ), b && /* @__PURE__ */ e.h(
      "div",
      {
        className: "absolute left-0 top-full mt-2 z-50 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg shadow-2xl p-2",
        style: { minWidth: 280, maxWidth: 360 }
      },
      ne.map((f) => /* @__PURE__ */ e.h(
        Ie,
        {
          key: f.key,
          launcher: f,
          onLaunch: () => {
            r(!1), f.action();
          },
          onResume: ($, A, G) => {
            r(!1), te($, A, G);
          },
          ...l
        }
      ))
    ));
  }
  e.registerSlot("core.nav", Me);
}
export {
  Be as default,
  Be as register
};
