function je({ apiUrl: e, fetchImpl: a = fetch }) {
  async function b() {
    const p = await a(e("/clis"));
    if (!p.ok) throw new Error(`GET /clis -> ${p.status}`);
    const l = await p.json();
    return Array.isArray(l) ? l : [];
  }
  async function O(p) {
    const l = await a(e("/build-command"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p || {})
    });
    if (!l.ok) throw new Error(`POST /build-command -> ${l.status}`);
    return l.json();
  }
  async function k(p, { limit: l, before: A, beforeId: F, origin: E, job: _, signal: H } = {}) {
    var M, X;
    let h = `type=${encodeURIComponent(p)}`;
    l != null && (h += `&limit=${encodeURIComponent(l)}`), A != null && (h += `&before=${encodeURIComponent(A)}`), F != null && (h += `&before_id=${encodeURIComponent(F)}`), E != null && (h += `&origin=${encodeURIComponent(E)}`), _ != null && (h += `&job=${encodeURIComponent(_)}`);
    const P = await a(e(`/agent-sessions?${h}`), H ? { signal: H } : void 0);
    if (!P.ok) throw new Error(`GET /agent-sessions -> ${P.status}`);
    const f = await P.json();
    if (l == null && E == null && _ == null && F == null) return Array.isArray(f) ? f : [];
    const J = (f == null ? void 0 : f.counts) || {}, U = (ie) => typeof ie == "number" ? ie : 0;
    return {
      sessions: Array.isArray(f == null ? void 0 : f.sessions) ? f.sessions : [],
      total: typeof (f == null ? void 0 : f.total) == "number" ? f.total : 0,
      hasMore: !!(f != null && f.has_more),
      counts: { mine: U(J.mine), automated: U(J.automated), unknown: U(J.unknown), all: U(J.all) },
      index: { done: U((M = f == null ? void 0 : f.index) == null ? void 0 : M.done), total: U((X = f == null ? void 0 : f.index) == null ? void 0 : X.total) }
    };
  }
  async function $(p, { origin: l = "automated", signal: A } = {}) {
    var H, h;
    const F = `type=${encodeURIComponent(p)}&origin=${encodeURIComponent(l)}`, E = await a(e(`/agent-sessions/groups?${F}`), A ? { signal: A } : void 0);
    if (!E.ok) throw new Error(`GET /agent-sessions/groups -> ${E.status}`);
    const _ = await E.json();
    return {
      groups: Array.isArray(_ == null ? void 0 : _.groups) ? _.groups : [],
      index: { done: ((H = _ == null ? void 0 : _.index) == null ? void 0 : H.done) || 0, total: ((h = _ == null ? void 0 : _.index) == null ? void 0 : h.total) || 0 }
    };
  }
  async function m(p, l, { restore: A = !1 } = {}) {
    const F = `type=${encodeURIComponent(p)}${A ? "&restore=1" : ""}`, E = await a(e(`/agent-sessions/${encodeURIComponent(l)}?${F}`), {
      method: "DELETE"
    });
    if (!E.ok) throw new Error(`DELETE /agent-sessions/${l} -> ${E.status}`);
    return E.json();
  }
  return { listClis: b, buildCommand: O, listSessions: k, listGroups: $, hideSession: m };
}
function Le(e, a, b) {
  const O = Array.isArray(e == null ? void 0 : e.sessions) ? e.sessions : [], k = a || [];
  if (!O.length || !k.length || !b)
    return { sessions: k, hasMore: !!b };
  const $ = k[k.length - 1], m = new Set(k.map((l) => l.session_id)), p = O.filter((l) => !m.has(l.session_id) && (l.updated_at < $.updated_at || l.updated_at === $.updated_at && l.session_id < $.session_id));
  return { sessions: [...k, ...p], hasMore: p.length ? !!e.hasMore : !0 };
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
function re(e) {
  return _e.get(e) || null;
}
function Ce(e = []) {
  const a = (e || []).filter((b) => b && b.type && b.type !== "terminal").map((b) => {
    const O = _e.get(b.type);
    return O ? { ...O, ...b } : b;
  });
  for (const b of [he, ge])
    a.some((O) => O.type === b.type) || a.push({ ...b });
  return a;
}
function Fe(e) {
  if (e === "gemini") return !0;
  const a = re(e);
  return !!(a && a.supportsInsecure && a.insecureFlag);
}
function Pe(e, a = !1) {
  return a ? "Insecure mode ON — click to disable" : e === "codex" ? "Click to enable insecure mode (--dangerously-bypass-approvals-and-sandbox)" : e === "gemini" ? "Click to enable insecure mode (--yolo — auto-approve all tools)" : e === "cursor" ? "Click to enable insecure mode (--approve-mcps --yolo)" : e === "copilot" ? "Click to enable insecure mode (--allow-all)" : e === "antigravity" ? "Click to enable insecure mode (--dangerously-skip-permissions)" : e === "opencode" ? "Click to enable insecure mode (--auto — auto-approve permissions not explicitly denied)" : "Click to enable insecure mode (skip all permission checks)";
}
function ke() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `sess-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}
function pe(e, a = null, b = !1, O = null, k = null, $ = null) {
  if (e === "gemini") {
    let l = "gemini";
    if (a)
      l += ` --resume ${a}`;
    else {
      const A = k || ke();
      l += ` --session-id ${A}`;
    }
    return b && (l += " --yolo"), l;
  }
  const m = re(e);
  if (!m)
    return $ || e;
  let p = $ || m.command;
  if (a)
    m.resumeSubcommand ? p += ` ${m.resumeSubcommand} ${a}` : m.resumeFlag && (p += ` ${m.resumeFlag} ${a}`);
  else if (m.supportsSessionId) {
    const l = k || ke();
    p += ` --session-id ${l}`;
  }
  return b && m.insecureFlag && (p += ` ${m.insecureFlag}`), p;
}
const Ue = "code-agent-clis", fe = /* @__PURE__ */ new Set(["claude", "codex", "copilot", "cursor", "antigravity", "opencode"]), Be = 50;
function Ge(e) {
  const a = je({
    apiUrl: e.app.apiUrl,
    fetchImpl: e.sdk.api.fetch
  });
  function b() {
    return typeof window < "u" && window.__awTerminal ? window.__awTerminal : {
      async createTerminal(t) {
        return (await e.sdk.api.fetch("/api/terminals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(t || {})
        })).json();
      },
      async restartTerminal(t, r) {
        return (await e.sdk.api.fetch(`/api/terminals/${encodeURIComponent(t)}/restart`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(r || {})
        })).json();
      },
      openTerminal(t) {
        return typeof window < "u" && window.__awOpenTerminal ? (window.__awOpenTerminal(t), !0) : !1;
      }
    };
  }
  async function O(t, r = null, o = null, c = {}) {
    var w;
    const s = (c.aiAgents || []).find((W) => W.type === t) || re(t) || (t === "antigravity" ? { label: "Antigravity", command: "agy" } : null), C = (s == null ? void 0 : s.label) || t, S = typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : `sess-${Date.now()}`;
    let u, y;
    if (r)
      u = o ? o.length > 60 ? o.slice(0, 57) + "…" : o : C, y = pe(t, r, !!c.isInsecure, u, null, s == null ? void 0 : s.command);
    else {
      u = `${C} - ${S.slice(-4)}`;
      const W = c.isInsecure !== void 0 ? !!c.isInsecure : !!((w = re(t)) != null && w.defaultInsecureOnCreate);
      y = pe(t, null, W, u, S, s == null ? void 0 : s.command);
    }
    const T = b(), B = await T.createTerminal({ name: u, command: y, type: t });
    return B != null && B.id && c.openWindow !== !1 && T.openTerminal(B.id), { ...B, name: u, command: y, agentSessionId: r || S };
  }
  if (typeof window < "u") {
    const t = {
      slug: Ue,
      clis: Ne,
      antigravityAgent: he,
      opencodeAgent: ge,
      getCli: re,
      withManagedAgentClis: Ce,
      supportsInsecureMode: Fe,
      getInsecureTooltip: Pe,
      buildAgentCommand: pe,
      launchAgentTerminal: O,
      listClis: a.listClis,
      buildCommandRemote: a.buildCommand,
      listSessions: a.listSessions,
      listGroups: a.listGroups,
      hideSession: a.hideSession
    };
    window.__awCodeAgentClis = t, window.dispatchEvent(new CustomEvent("aw-code-agent-clis-ready", { detail: t })), typeof e.onDispose == "function" && e.onDispose(() => {
      window.__awCodeAgentClis === t && delete window.__awCodeAgentClis;
    });
  }
  const { useState: k, useRef: $, useCallback: m, useEffect: p } = e.React, { createPortal: l } = e.ReactDOM, A = {
    bolt: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "currentColor", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15v-4H7l5-8v4h4l-5 8z" })),
    copilot: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "currentColor", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" })),
    cursor: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "currentColor", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M4 0l16 12.279-6.985 1.205 2.854 10.516L4 0z" })),
    codex: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M12 3l7.5 4.25v8.5L12 20l-7.5-4.25v-8.5L12 3z" }), /* @__PURE__ */ e.h("path", { d: "M8.5 9.5L12 7.5l3.5 2v5L12 16.5l-3.5-2v-5z" })),
    opencode: (t) => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", style: { color: t } }, /* @__PURE__ */ e.h("path", { d: "M8 7l-5 5 5 5" }), /* @__PURE__ */ e.h("path", { d: "M16 7l5 5-5 5" })),
    antigravity: () => /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ e.h("path", { d: "M12 2.5c.7 5.3 4.2 8.8 9.5 9.5-5.3.7-8.8 4.2-9.5 9.5-.7-5.3-4.2-8.8-9.5-9.5 5.3-.7 8.8-4.2 9.5-9.5Z", fill: "#4285F4" }), /* @__PURE__ */ e.h("path", { d: "M12 2.5c.7 5.3 4.2 8.8 9.5 9.5H12V2.5Z", fill: "#34A853" }), /* @__PURE__ */ e.h("path", { d: "M12 12h9.5c-5.3.7-8.8 4.2-9.5 9.5V12Z", fill: "#FBBC04" }), /* @__PURE__ */ e.h("path", { d: "M2.5 12H12v9.5c-.7-5.3-4.2-8.8-9.5-9.5Z", fill: "#EA4335" }))
  };
  function F({ iconName: t, color: r }) {
    const o = A[t];
    return o ? o(r) : /* @__PURE__ */ e.h(
      "span",
      {
        className: "w-3 h-3 shrink-0 rounded-sm text-[8px] font-bold flex items-center justify-center leading-none",
        style: { backgroundColor: r || "#888", color: "#fff" }
      },
      (t || "?")[0].toUpperCase()
    );
  }
  const E = 8e3, _ = 4e3, H = [["mine", "Mine"], ["automated", "Automated"], ["all", "All"]], h = { entries: {}, meta: {}, version: 0, listeners: /* @__PURE__ */ new Set() }, P = () => {
    h.version += 1, h.listeners.forEach((t) => t());
  }, f = (t, r, o) => `${t}|${r}|${o ?? ""}`, Q = (t) => h.entries[t] || (h.entries[t] = { status: "idle", error: null, at: 0, inflight: !1 });
  function J(t) {
    const r = typeof AbortController < "u" ? new AbortController() : null;
    let o;
    const c = new Promise((v, s) => {
      o = setTimeout(() => {
        r == null || r.abort(), s(new Error("Timed out"));
      }, E);
    });
    return Promise.race([t(r == null ? void 0 : r.signal), c]).finally(() => clearTimeout(o));
  }
  async function U(t) {
    try {
      return await J(t);
    } catch {
      return J(t);
    }
  }
  async function M(t, r, o, { more: c = !1, force: v = !1 } = {}) {
    var S;
    const s = Q(f(t, r, o));
    if (s.inflight || !c && !v && s.status === "ok" && Date.now() - s.at < _) return;
    const C = c && ((S = s.sessions) != null && S.length) ? s.sessions[s.sessions.length - 1] : null;
    s.inflight = !0, s.status = s.sessions ? "refreshing" : "loading", s.error = null, P();
    try {
      const u = await U((y) => a.listSessions(t, {
        limit: Be,
        origin: r,
        job: o,
        signal: y,
        ...C ? { before: C.updated_at, beforeId: C.session_id } : {}
      }));
      if (c && s.sessions) {
        const y = new Set(s.sessions.map((T) => T.session_id));
        s.sessions = [...s.sessions, ...u.sessions.filter((T) => !y.has(T.session_id))], s.hasMore = u.hasMore;
      } else {
        const y = Le(s, u.sessions, u.hasMore);
        s.sessions = y.sessions, s.hasMore = y.hasMore;
      }
      s.total = u.total, s.status = "ok", s.at = Date.now(), h.meta[t] = { counts: u.counts, index: u.index };
    } catch (u) {
      s.status = "error", s.error = (u == null ? void 0 : u.message) || "Failed to load";
    } finally {
      s.inflight = !1, P();
    }
  }
  async function X(t, { force: r = !1 } = {}) {
    const o = Q(`${t}|groups`);
    if (!o.inflight && !(!r && o.status === "ok" && Date.now() - o.at < _)) {
      o.inflight = !0, o.status = o.groups ? "refreshing" : "loading", o.error = null, P();
      try {
        const c = await U((v) => a.listGroups(t, { origin: "automated", signal: v }));
        o.groups = c.groups, o.status = "ok", o.at = Date.now(), h.meta[t] = { ...h.meta[t] || {}, index: c.index };
      } catch (c) {
        o.status = "error", o.error = (c == null ? void 0 : c.message) || "Failed to load";
      } finally {
        o.inflight = !1, P();
      }
    }
  }
  function ie(t) {
    fe.has(t) && M(t, "mine", null);
  }
  function Se(t, r) {
    Object.keys(h.entries).forEach((c) => {
      const v = h.entries[c];
      if (!c.startsWith(`${t}|`) || !v.sessions) return;
      const s = v.sessions.length;
      v.sessions = v.sessions.filter((C) => C.session_id !== r), v.sessions.length !== s && (v.total = Math.max(0, (v.total || 0) - 1)), v.at = 0;
    });
    const o = h.meta[t];
    o != null && o.counts && (o.counts = Object.fromEntries(Object.entries(o.counts).map(([c, v]) => [c, c === "unknown" ? v : Math.max(0, v - 1)]))), P();
  }
  function $e() {
    const [, t] = k(0);
    p(() => {
      const r = () => t((o) => o + 1);
      return h.listeners.add(r), () => h.listeners.delete(r);
    }, []);
  }
  const K = (t) => typeof t == "number" ? t.toLocaleString() : "…";
  function ce() {
    return /* @__PURE__ */ e.h("div", { "aria-busy": "true", "aria-label": "Loading sessions" }, [0, 1, 2, 3, 4].map((t) => /* @__PURE__ */ e.h("div", { key: t, className: "px-3 py-2 border-b border-[var(--color-border)] animate-pulse" }, /* @__PURE__ */ e.h("div", { className: "h-3 rounded bg-white/10", style: { width: `${70 - t * 8}%` } }), /* @__PURE__ */ e.h("div", { className: "h-2 rounded bg-white/5 mt-1.5", style: { width: "45%" } }))));
  }
  function ee({ message: t, onRetry: r }) {
    return /* @__PURE__ */ e.h("div", { className: "px-3 py-3 text-xs flex items-center gap-2 min-w-0" }, /* @__PURE__ */ e.h("span", { className: "text-[var(--color-danger)] truncate min-w-0 flex-1" }, "Couldn't load sessions (", t, ")"), /* @__PURE__ */ e.h(
      "button",
      {
        onClick: (o) => {
          o.stopPropagation(), r();
        },
        className: "shrink-0 px-2 py-0.5 rounded border border-[var(--color-border)] text-[var(--color-accent)] hover:bg-white/5"
      },
      "Retry"
    ));
  }
  function Me({
    launcher: t,
    runningAgentSessionMap: r,
    liveAgentSessions: o,
    onLaunch: c,
    onResume: v,
    onOpenRunningAgentSession: s,
    onFlyoutEnter: C,
    onFlyoutLeave: S
  }) {
    $e();
    const [u, y] = k(!1), [T, B] = k({ top: 0, left: 0, width: 320 }), [w, W] = k("mine"), [V, te] = k({}), ae = $(null), ne = $(null), Z = $(!1), d = t.key, g = fe.has(d), I = m(() => {
      Z.current || (Z.current = !0, C == null || C());
    }, [C]), j = m(() => {
      Z.current && (Z.current = !1, S == null || S());
    }, [S]), G = m(() => {
      clearTimeout(ne.current);
    }, []), we = m(() => {
      G(), ne.current = setTimeout(() => {
        y(!1), j();
      }, 150);
    }, [G, j]);
    p(() => () => {
      clearTimeout(ne.current), j();
    }, [j]);
    const le = m(() => {
      G(), y(!1), j();
    }, [G, j]), ue = m((n) => {
      w === "automated" ? (X(d, { force: n }), Object.keys(V).forEach((i) => {
        V[i] && M(d, "automated", i, { force: n });
      })) : M(d, w, null, { force: n });
    }, [d, w, V]), Re = m(() => {
      var i;
      if (!g) return;
      G();
      const n = (i = ae.current) == null ? void 0 : i.getBoundingClientRect();
      if (n) {
        const x = typeof window < "u" ? window.innerWidth : 1024, N = Math.max(200, Math.min(320, x - 16)), L = Math.max(8, Math.min(n.right + 4, x - N - 8));
        B({ top: n.top, left: L, width: N });
      }
      u || (W("mine"), te({})), y(!0), I(), M(d, "mine", null);
    }, [g, G, I, u, d]);
    p(() => {
      u && ue(!1);
    }, [u, w]);
    const D = h.meta[d], se = !!D && D.index.total > 0 && D.index.done < D.index.total;
    p(() => {
      if (!u || !se) return;
      const n = setInterval(() => ue(!0), 2500);
      return () => clearInterval(n);
    }, [u, se, ue]);
    const R = w === "automated" ? null : Q(f(d, w, null)), Oe = Q(`${d}|groups`), Ee = m((n) => {
      if (!R || !R.hasMore || R.inflight) return;
      const i = n.currentTarget;
      i.scrollHeight - i.scrollTop - i.clientHeight < 120 && M(d, w, null, { more: !0 });
    }, [R, d, w]), xe = (n) => [...n].sort((i, x) => {
      const N = !!r[`${d}:${i.session_id}`], L = !!r[`${d}:${x.session_id}`];
      if (N !== L) return N ? -1 : 1;
      const q = (i.updated_at || i.created_at || 0) * 1e3, Y = (x.updated_at || x.created_at || 0) * 1e3;
      return q !== Y ? Y - q : (i.name || "(untitled)").toLowerCase().localeCompare((x.name || "(untitled)").toLowerCase());
    }), be = /* @__PURE__ */ new Set();
    Object.keys(h.entries).forEach((n) => {
      n.startsWith(`${d}|`) && (h.entries[n].sessions || []).forEach((i) => be.add(i.session_id));
    });
    const de = w === "automated" ? [] : (o || []).filter(
      (n) => n.type === d && n.alive && (!n.agent_session_id || !be.has(n.agent_session_id))
    ), ve = (n) => {
      const i = n.session_id ? `${n.session_id.slice(0, 8)}-${n.session_id.slice(9, 13)}…` : "", x = n.name || i || "(untitled)";
      let N = "";
      const L = n.updated_at ? new Date(n.updated_at * 1e3) : n.created_at ? new Date(n.created_at * 1e3) : null;
      L && !isNaN(L) && (N = `${L.toLocaleDateString()} ${L.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      const q = [i, N].filter(Boolean).join(" · "), Y = r[`${d}:${n.session_id}`], Ae = (me) => {
        me.stopPropagation(), Se(d, n.session_id), a.hideSession(d, n.session_id).catch(() => {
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
              me.stopPropagation(), le(), Y ? s(Y) : v(d, n.session_id, x);
            },
            className: "w-full min-w-0 text-left px-3 py-2 pr-9",
            title: `${Y ? "Open" : "Resume"} "${x}" (${n.session_id})`
          },
          /* @__PURE__ */ e.h("div", { className: "text-xs font-medium text-[var(--color-text-primary)] truncate flex items-center gap-2 min-w-0" }, Y && /* @__PURE__ */ e.h("span", { className: "w-2 h-2 rounded-full bg-emerald-400 shrink-0" }), /* @__PURE__ */ e.h("span", { className: "truncate min-w-0" }, x)),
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
      var x;
      return n.hasMore && /* @__PURE__ */ e.h(
        "button",
        {
          onClick: (N) => {
            N.stopPropagation(), i();
          },
          disabled: n.inflight,
          className: "w-full text-left px-3 py-2 text-xs text-[var(--color-text-muted)] hover:bg-white/5 disabled:opacity-60"
        },
        n.inflight ? "Loading…" : `Load more (${Math.max(0, (n.total || 0) - (((x = n.sessions) == null ? void 0 : x.length) || 0))} remaining)`
      );
    };
    let z;
    if (w === "automated") {
      const n = Oe;
      !n.groups && n.status === "error" ? z = /* @__PURE__ */ e.h(ee, { message: n.error, onRetry: () => X(d, { force: !0 }) }) : n.groups ? n.groups.length === 0 ? z = /* @__PURE__ */ e.h("div", { className: "px-3 py-3 text-xs text-[var(--color-text-muted)]" }, se ? "Still indexing sessions…" : "No automated sessions.") : z = /* @__PURE__ */ e.h(e.React.Fragment, null, n.status === "error" && /* @__PURE__ */ e.h(ee, { message: n.error, onRetry: () => X(d, { force: !0 }) }), n.groups.map((i) => {
        const x = !!V[i.job], N = x ? Q(f(d, "automated", i.job)) : null;
        return /* @__PURE__ */ e.h("div", { key: i.job, className: "border-b border-[var(--color-border)] last:border-0 min-w-0" }, /* @__PURE__ */ e.h(
          "button",
          {
            onClick: (L) => {
              L.stopPropagation(), te((q) => ({ ...q, [i.job]: !q[i.job] })), x || M(d, "automated", i.job, { force: !0 });
            },
            "aria-expanded": x,
            className: "w-full min-w-0 text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-white/5"
          },
          /* @__PURE__ */ e.h("span", { className: "text-[var(--color-text-muted)] shrink-0" }, x ? "▾" : "▸"),
          /* @__PURE__ */ e.h("span", { className: "truncate min-w-0 flex-1 text-[var(--color-text-primary)]" }, i.job),
          /* @__PURE__ */ e.h("span", { className: "shrink-0 text-[10px] text-[var(--color-text-muted)]" }, K(i.count))
        ), x && N && /* @__PURE__ */ e.h("div", { className: "pl-3 min-w-0" }, !N.sessions && N.status === "error" ? /* @__PURE__ */ e.h(ee, { message: N.error, onRetry: () => M(d, "automated", i.job, { force: !0 }) }) : N.sessions ? /* @__PURE__ */ e.h(e.React.Fragment, null, xe(N.sessions).map(ve), ye(N, () => M(d, "automated", i.job, { more: !0 }))) : /* @__PURE__ */ e.h(ce, null)));
      })) : z = /* @__PURE__ */ e.h(ce, null);
    } else !R.sessions && R.status === "error" ? z = /* @__PURE__ */ e.h(ee, { message: R.error, onRetry: () => M(d, w, null, { force: !0 }) }) : R.sessions ? z = /* @__PURE__ */ e.h(e.React.Fragment, null, R.status === "error" && /* @__PURE__ */ e.h(ee, { message: R.error, onRetry: () => M(d, w, null, { force: !0 }) }), R.sessions.length === 0 && de.length === 0 && R.status !== "error" && /* @__PURE__ */ e.h("div", { className: "px-3 py-3 text-xs text-[var(--color-text-muted)]" }, se ? "Still indexing sessions…" : w === "mine" ? "No sessions started from here yet." : "No previous sessions for this project."), xe(R.sessions).map(ve), ye(R, () => M(d, w, null, { more: !0 }))) : z = de.length ? null : /* @__PURE__ */ e.h(ce, null);
    const oe = D == null ? void 0 : D.counts, Te = oe ? oe[w] : void 0;
    return /* @__PURE__ */ e.h(e.React.Fragment, null, /* @__PURE__ */ e.h(
      "button",
      {
        ref: ae,
        onMouseEnter: Re,
        onMouseLeave: we,
        onClick: (n) => {
          n.stopPropagation(), le(), c();
        },
        className: "w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/[0.06] cursor-pointer text-left"
      },
      /* @__PURE__ */ e.h(F, { iconName: t.icon, color: t.color }),
      /* @__PURE__ */ e.h("span", { className: "flex-1 text-[13px] text-[var(--color-text-primary)]" }, t.label),
      g ? /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 text-[var(--color-text-muted)] opacity-60", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" }, /* @__PURE__ */ e.h("path", { d: "M9 6l6 6-6 6" })) : /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 text-[var(--color-accent)] opacity-60", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" }, /* @__PURE__ */ e.h("path", { d: "M12 5v14M5 12h14" }))
    ), u && g && l(
      /* @__PURE__ */ e.h(
        "div",
        {
          onMouseEnter: G,
          onMouseLeave: we,
          onScroll: Ee,
          className: "fixed bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg shadow-2xl shadow-black/60",
          style: {
            top: Math.max(8, T.top - 5),
            left: T.left,
            zIndex: 99999,
            width: T.width,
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
              n.stopPropagation(), le(), c();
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
            "aria-selected": w === n,
            onClick: (x) => {
              x.stopPropagation(), W(n);
            },
            className: `flex-1 min-w-0 px-2 py-1.5 truncate ${w === n ? "text-[var(--color-accent)] border-b-2 border-[var(--color-accent)]" : "text-[var(--color-text-muted)] hover:bg-white/5"}`
          },
          i,
          " ",
          /* @__PURE__ */ e.h("span", { className: "opacity-70" }, K(oe == null ? void 0 : oe[n]))
        ))),
        se && /* @__PURE__ */ e.h("div", { className: "px-3 py-1 text-[10px] text-[var(--color-text-muted)]" }, "Indexing sessions… ", K(D.index.done), "/", K(D.index.total)),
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
                i.stopPropagation(), le(), s(n.id);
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
  function Ie({
    aiAgents: t,
    agentSessions: r,
    onCreateAgent: o,
    onToggleAgent: c
  }) {
    const [v, s] = k(!1), C = $(null), S = $(0), u = $(!1), y = m(() => {
      clearTimeout(C.current), C.current = setTimeout(() => {
        !u.current && S.current === 0 && s(!1);
      }, 150);
    }, []), T = m(() => {
      u.current = !0, clearTimeout(C.current), s(!0), fe.forEach(ie);
    }, []), B = m(() => {
      u.current = !1, y();
    }, [y]), w = m(() => {
      S.current += 1, clearTimeout(C.current);
    }, []), W = m(() => {
      S.current = Math.max(0, S.current - 1), S.current === 0 && !u.current && y();
    }, [y]);
    p(() => () => clearTimeout(C.current), []);
    const V = (r == null ? void 0 : r.length) || 0, te = m((g, I = null, j = null) => {
      if (typeof o == "function") {
        o(g, I, j);
        return;
      }
      O(g, I, j, { aiAgents: t }).catch(() => {
      });
    }, [o, t]), ae = m((g) => {
      if (typeof c == "function") {
        c(g);
        return;
      }
      b().openTerminal(g);
    }, [c]), ne = Ce(t || []).map((I) => ({
      key: I.type,
      label: I.label || I.type,
      icon: I.icon,
      color: I.color,
      action: () => te(I.type)
    })), Z = {};
    (r || []).forEach((g) => {
      g.type && g.agent_session_id && (Z[`${g.type}:${g.agent_session_id}`] = g.id);
    });
    const d = {
      runningAgentSessionMap: Z,
      liveAgentSessions: r,
      onOpenRunningAgentSession: (g) => {
        s(!1), ae(g);
      },
      onFlyoutEnter: w,
      onFlyoutLeave: W
    };
    return /* @__PURE__ */ e.h("div", { className: "relative", onMouseEnter: T, onMouseLeave: B }, /* @__PURE__ */ e.h(
      "button",
      {
        onClick: () => s((g) => !g),
        className: "px-3 py-1 text-xs rounded transition-colors cursor-pointer text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-white/5"
      },
      "Agents",
      V > 0 && /* @__PURE__ */ e.h("span", { className: "ml-1.5 inline-flex items-center justify-center min-w-[16px] h-[16px] rounded-full text-[9px] font-bold px-1 bg-[var(--color-accent)]/20 text-[var(--color-accent)]" }, V)
    ), v && /* @__PURE__ */ e.h(
      "div",
      {
        className: "absolute left-0 top-full mt-2 z-50 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg shadow-2xl p-2",
        style: { minWidth: 280, maxWidth: 360 }
      },
      ne.map((g) => /* @__PURE__ */ e.h(
        Me,
        {
          key: g.key,
          launcher: g,
          onLaunch: () => {
            s(!1), g.action();
          },
          onResume: (I, j, G) => {
            s(!1), te(I, j, G);
          },
          ...d
        }
      ))
    ));
  }
  e.registerSlot("core.nav", Ie);
}
export {
  Ge as default,
  Ge as register
};
