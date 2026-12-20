function je({ apiUrl: e, fetchImpl: i = fetch }) {
  async function x() {
    const p = await i(e("/clis"));
    if (!p.ok) throw new Error(`GET /clis -> ${p.status}`);
    const c = await p.json();
    return Array.isArray(c) ? c : [];
  }
  async function _(p) {
    const c = await i(e("/build-command"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p || {})
    });
    if (!c.ok) throw new Error(`POST /build-command -> ${c.status}`);
    return c.json();
  }
  async function y(p, { limit: c, before: A, beforeId: F, origin: O, job: S, signal: H } = {}) {
    var M, X;
    let f = `type=${encodeURIComponent(p)}`;
    c != null && (f += `&limit=${encodeURIComponent(c)}`), A != null && (f += `&before=${encodeURIComponent(A)}`), F != null && (f += `&before_id=${encodeURIComponent(F)}`), O != null && (f += `&origin=${encodeURIComponent(O)}`), S != null && (f += `&job=${encodeURIComponent(S)}`);
    const P = await i(e(`/agent-sessions?${f}`), H ? { signal: H } : void 0);
    if (!P.ok) throw new Error(`GET /agent-sessions -> ${P.status}`);
    const h = await P.json();
    if (c == null && O == null && S == null && F == null) return Array.isArray(h) ? h : [];
    const J = (h == null ? void 0 : h.counts) || {}, U = (ie) => typeof ie == "number" ? ie : 0;
    return {
      sessions: Array.isArray(h == null ? void 0 : h.sessions) ? h.sessions : [],
      total: typeof (h == null ? void 0 : h.total) == "number" ? h.total : 0,
      hasMore: !!(h != null && h.has_more),
      counts: { mine: U(J.mine), automated: U(J.automated), unknown: U(J.unknown), all: U(J.all) },
      index: { done: U((M = h == null ? void 0 : h.index) == null ? void 0 : M.done), total: U((X = h == null ? void 0 : h.index) == null ? void 0 : X.total) }
    };
  }
  async function $(p, { origin: c = "automated", signal: A } = {}) {
    var H, f;
    const F = `type=${encodeURIComponent(p)}&origin=${encodeURIComponent(c)}`, O = await i(e(`/agent-sessions/groups?${F}`), A ? { signal: A } : void 0);
    if (!O.ok) throw new Error(`GET /agent-sessions/groups -> ${O.status}`);
    const S = await O.json();
    return {
      groups: Array.isArray(S == null ? void 0 : S.groups) ? S.groups : [],
      index: { done: ((H = S == null ? void 0 : S.index) == null ? void 0 : H.done) || 0, total: ((f = S == null ? void 0 : S.index) == null ? void 0 : f.total) || 0 }
    };
  }
  async function m(p, c, { restore: A = !1 } = {}) {
    const F = `type=${encodeURIComponent(p)}${A ? "&restore=1" : ""}`, O = await i(e(`/agent-sessions/${encodeURIComponent(c)}?${F}`), {
      method: "DELETE"
    });
    if (!O.ok) throw new Error(`DELETE /agent-sessions/${c} -> ${O.status}`);
    return O.json();
  }
  return { listClis: x, buildCommand: _, listSessions: y, listGroups: $, hideSession: m };
}
function Le(e, i, x) {
  const _ = Array.isArray(e == null ? void 0 : e.sessions) ? e.sessions : [], y = i || [];
  if (!_.length || !y.length || !x)
    return { sessions: y, hasMore: !!x };
  const $ = y[y.length - 1], m = new Set(y.map((c) => c.session_id)), p = _.filter((c) => !m.has(c.session_id) && (c.updated_at < $.updated_at || c.updated_at === $.updated_at && c.session_id < $.session_id));
  return { sessions: [...y, ...p], hasMore: p.length ? !!e.hasMore : !0 };
}
function Fe(e, i) {
  const x = i === "interactive" ? "mine" : i === "runner" || i === "headless" ? "automated" : "unknown";
  return Object.fromEntries(Object.entries(e).map(
    ([_, y]) => [_, _ === x || _ === "all" ? Math.max(0, y - 1) : y]
  ));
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
  const i = (e || []).filter((x) => x && x.type && x.type !== "terminal").map((x) => {
    const _ = _e.get(x.type);
    return _ ? { ..._, ...x } : x;
  });
  for (const x of [he, ge])
    i.some((_) => _.type === x.type) || i.push({ ...x });
  return i;
}
function Pe(e) {
  if (e === "gemini") return !0;
  const i = re(e);
  return !!(i && i.supportsInsecure && i.insecureFlag);
}
function Ue(e, i = !1) {
  return i ? "Insecure mode ON — click to disable" : e === "codex" ? "Click to enable insecure mode (--dangerously-bypass-approvals-and-sandbox)" : e === "gemini" ? "Click to enable insecure mode (--yolo — auto-approve all tools)" : e === "cursor" ? "Click to enable insecure mode (--approve-mcps --yolo)" : e === "copilot" ? "Click to enable insecure mode (--allow-all)" : e === "antigravity" ? "Click to enable insecure mode (--dangerously-skip-permissions)" : e === "opencode" ? "Click to enable insecure mode (--auto — auto-approve permissions not explicitly denied)" : "Click to enable insecure mode (skip all permission checks)";
}
function ke() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `sess-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}
function pe(e, i = null, x = !1, _ = null, y = null, $ = null) {
  if (e === "gemini") {
    let c = "gemini";
    if (i)
      c += ` --resume ${i}`;
    else {
      const A = y || ke();
      c += ` --session-id ${A}`;
    }
    return x && (c += " --yolo"), c;
  }
  const m = re(e);
  if (!m)
    return $ || e;
  let p = $ || m.command;
  if (i)
    m.resumeSubcommand ? p += ` ${m.resumeSubcommand} ${i}` : m.resumeFlag && (p += ` ${m.resumeFlag} ${i}`);
  else if (m.supportsSessionId) {
    const c = y || ke();
    p += ` --session-id ${c}`;
  }
  return x && m.insecureFlag && (p += ` ${m.insecureFlag}`), p;
}
const Be = "code-agent-clis", fe = /* @__PURE__ */ new Set(["claude", "codex", "copilot", "cursor", "antigravity", "opencode"]), Ge = 50;
function De(e) {
  const i = je({
    apiUrl: e.app.apiUrl,
    fetchImpl: e.sdk.api.fetch
  });
  function x() {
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
  async function _(t, r = null, o = null, u = {}) {
    var b;
    const s = (u.aiAgents || []).find((W) => W.type === t) || re(t) || (t === "antigravity" ? { label: "Antigravity", command: "agy" } : null), g = (s == null ? void 0 : s.label) || t, k = typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : `sess-${Date.now()}`;
    let l, C;
    if (r)
      l = o ? o.length > 60 ? o.slice(0, 57) + "…" : o : g, C = pe(t, r, !!u.isInsecure, l, null, s == null ? void 0 : s.command);
    else {
      l = `${g} - ${k.slice(-4)}`;
      const W = u.isInsecure !== void 0 ? !!u.isInsecure : !!((b = re(t)) != null && b.defaultInsecureOnCreate);
      C = pe(t, null, W, l, k, s == null ? void 0 : s.command);
    }
    const T = x(), B = await T.createTerminal({ name: l, command: C, type: t });
    return B != null && B.id && u.openWindow !== !1 && T.openTerminal(B.id), { ...B, name: l, command: C, agentSessionId: r || k };
  }
  if (typeof window < "u") {
    const t = {
      slug: Be,
      clis: Ne,
      antigravityAgent: he,
      opencodeAgent: ge,
      getCli: re,
      withManagedAgentClis: Ce,
      supportsInsecureMode: Pe,
      getInsecureTooltip: Ue,
      buildAgentCommand: pe,
      launchAgentTerminal: _,
      listClis: i.listClis,
      buildCommandRemote: i.buildCommand,
      listSessions: i.listSessions,
      listGroups: i.listGroups,
      hideSession: i.hideSession
    };
    window.__awCodeAgentClis = t, window.dispatchEvent(new CustomEvent("aw-code-agent-clis-ready", { detail: t })), typeof e.onDispose == "function" && e.onDispose(() => {
      window.__awCodeAgentClis === t && delete window.__awCodeAgentClis;
    });
  }
  const { useState: y, useRef: $, useCallback: m, useEffect: p } = e.React, { createPortal: c } = e.ReactDOM, A = {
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
  const O = 8e3, S = 4e3, H = [["mine", "Mine"], ["automated", "Automated"], ["all", "All"]], f = { entries: {}, meta: {}, version: 0, listeners: /* @__PURE__ */ new Set() }, P = () => {
    f.version += 1, f.listeners.forEach((t) => t());
  }, h = (t, r, o) => `${t}|${r}|${o ?? ""}`, Q = (t) => f.entries[t] || (f.entries[t] = { status: "idle", error: null, at: 0, inflight: !1 });
  function J(t) {
    const r = typeof AbortController < "u" ? new AbortController() : null;
    let o;
    const u = new Promise((E, s) => {
      o = setTimeout(() => {
        r == null || r.abort(), s(new Error("Timed out"));
      }, O);
    });
    return Promise.race([t(r == null ? void 0 : r.signal), u]).finally(() => clearTimeout(o));
  }
  async function U(t) {
    try {
      return await J(t);
    } catch {
      return J(t);
    }
  }
  async function M(t, r, o, { more: u = !1, force: E = !1 } = {}) {
    var k;
    const s = Q(h(t, r, o));
    if (s.inflight || !u && !E && s.status === "ok" && Date.now() - s.at < S) return;
    const g = u && ((k = s.sessions) != null && k.length) ? s.sessions[s.sessions.length - 1] : null;
    s.inflight = !0, s.status = s.sessions ? "refreshing" : "loading", s.error = null, P();
    try {
      const l = await U((C) => i.listSessions(t, {
        limit: Ge,
        origin: r,
        job: o,
        signal: C,
        ...g ? { before: g.updated_at, beforeId: g.session_id } : {}
      }));
      if (u && s.sessions) {
        const C = new Set(s.sessions.map((T) => T.session_id));
        s.sessions = [...s.sessions, ...l.sessions.filter((T) => !C.has(T.session_id))], s.hasMore = l.hasMore;
      } else {
        const C = Le(s, l.sessions, l.hasMore);
        s.sessions = C.sessions, s.hasMore = C.hasMore;
      }
      s.total = l.total, s.status = "ok", s.at = Date.now(), f.meta[t] = { counts: l.counts, index: l.index };
    } catch (l) {
      s.status = "error", s.error = (l == null ? void 0 : l.message) || "Failed to load";
    } finally {
      s.inflight = !1, P();
    }
  }
  async function X(t, { force: r = !1 } = {}) {
    const o = Q(`${t}|groups`);
    if (!o.inflight && !(!r && o.status === "ok" && Date.now() - o.at < S)) {
      o.inflight = !0, o.status = o.groups ? "refreshing" : "loading", o.error = null, P();
      try {
        const u = await U((E) => i.listGroups(t, { origin: "automated", signal: E }));
        o.groups = u.groups, o.status = "ok", o.at = Date.now(), f.meta[t] = { ...f.meta[t] || {}, index: u.index };
      } catch (u) {
        o.status = "error", o.error = (u == null ? void 0 : u.message) || "Failed to load";
      } finally {
        o.inflight = !1, P();
      }
    }
  }
  function ie(t) {
    fe.has(t) && M(t, "mine", null);
  }
  function Se(t, r, o) {
    Object.keys(f.entries).forEach((s) => {
      const g = f.entries[s];
      if (!s.startsWith(`${t}|`) || !g.sessions) return;
      const k = g.sessions.length;
      g.sessions = g.sessions.filter((l) => l.session_id !== r), g.sessions.length !== k && (g.total = Math.max(0, (g.total || 0) - 1)), g.at = 0;
    });
    const u = f.meta[t];
    u != null && u.counts && (u.counts = Fe(u.counts, o));
    const E = f.entries[`${t}|groups`];
    E && (E.at = 0), P();
  }
  function $e() {
    const [, t] = y(0);
    p(() => {
      const r = () => t((o) => o + 1);
      return f.listeners.add(r), () => f.listeners.delete(r);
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
    onLaunch: u,
    onResume: E,
    onOpenRunningAgentSession: s,
    onFlyoutEnter: g,
    onFlyoutLeave: k
  }) {
    $e();
    const [l, C] = y(!1), [T, B] = y({ top: 0, left: 0, width: 320 }), [b, W] = y("mine"), [V, te] = y({}), ae = $(null), ne = $(null), Z = $(!1), d = t.key, w = fe.has(d), I = m(() => {
      Z.current || (Z.current = !0, g == null || g());
    }, [g]), j = m(() => {
      Z.current && (Z.current = !1, k == null || k());
    }, [k]), G = m(() => {
      clearTimeout(ne.current);
    }, []), we = m(() => {
      G(), ne.current = setTimeout(() => {
        C(!1), j();
      }, 150);
    }, [G, j]);
    p(() => () => {
      clearTimeout(ne.current), j();
    }, [j]);
    const le = m(() => {
      G(), C(!1), j();
    }, [G, j]), ue = m((n) => {
      b === "automated" ? (X(d, { force: n }), Object.keys(V).forEach((a) => {
        V[a] && M(d, "automated", a, { force: n });
      })) : M(d, b, null, { force: n });
    }, [d, b, V]), Re = m(() => {
      var a;
      if (!w) return;
      G();
      const n = (a = ae.current) == null ? void 0 : a.getBoundingClientRect();
      if (n) {
        const v = typeof window < "u" ? window.innerWidth : 1024, N = Math.max(200, Math.min(320, v - 16)), L = Math.max(8, Math.min(n.right + 4, v - N - 8));
        B({ top: n.top, left: L, width: N });
      }
      l || (W("mine"), te({})), C(!0), I(), M(d, "mine", null);
    }, [w, G, I, l, d]);
    p(() => {
      l && ue(!1);
    }, [l, b]);
    const D = f.meta[d], se = !!D && D.index.total > 0 && D.index.done < D.index.total;
    p(() => {
      if (!l || !se) return;
      const n = setInterval(() => ue(!0), 2500);
      return () => clearInterval(n);
    }, [l, se, ue]);
    const R = b === "automated" ? null : Q(h(d, b, null)), Oe = Q(`${d}|groups`), Ee = m((n) => {
      if (!R || !R.hasMore || R.inflight) return;
      const a = n.currentTarget;
      a.scrollHeight - a.scrollTop - a.clientHeight < 120 && M(d, b, null, { more: !0 });
    }, [R, d, b]), xe = (n) => [...n].sort((a, v) => {
      const N = !!r[`${d}:${a.session_id}`], L = !!r[`${d}:${v.session_id}`];
      if (N !== L) return N ? -1 : 1;
      const q = (a.updated_at || a.created_at || 0) * 1e3, Y = (v.updated_at || v.created_at || 0) * 1e3;
      return q !== Y ? Y - q : (a.name || "(untitled)").toLowerCase().localeCompare((v.name || "(untitled)").toLowerCase());
    }), be = /* @__PURE__ */ new Set();
    Object.keys(f.entries).forEach((n) => {
      n.startsWith(`${d}|`) && (f.entries[n].sessions || []).forEach((a) => be.add(a.session_id));
    });
    const de = b === "automated" ? [] : (o || []).filter(
      (n) => n.type === d && n.alive && (!n.agent_session_id || !be.has(n.agent_session_id))
    ), ve = (n) => {
      const a = n.session_id ? `${n.session_id.slice(0, 8)}-${n.session_id.slice(9, 13)}…` : "", v = n.name || a || "(untitled)";
      let N = "";
      const L = n.updated_at ? new Date(n.updated_at * 1e3) : n.created_at ? new Date(n.created_at * 1e3) : null;
      L && !isNaN(L) && (N = `${L.toLocaleDateString()} ${L.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      const q = [a, N].filter(Boolean).join(" · "), Y = r[`${d}:${n.session_id}`], Ae = (me) => {
        me.stopPropagation(), Se(d, n.session_id, n.origin), i.hideSession(d, n.session_id).catch(() => {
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
              me.stopPropagation(), le(), Y ? s(Y) : E(d, n.session_id, v);
            },
            className: "w-full min-w-0 text-left px-3 py-2 pr-9",
            title: `${Y ? "Open" : "Resume"} "${v}" (${n.session_id})`
          },
          /* @__PURE__ */ e.h("div", { className: "text-xs font-medium text-[var(--color-text-primary)] truncate flex items-center gap-2 min-w-0" }, Y && /* @__PURE__ */ e.h("span", { className: "w-2 h-2 rounded-full bg-emerald-400 shrink-0" }), /* @__PURE__ */ e.h("span", { className: "truncate min-w-0" }, v)),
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
    }, ye = (n, a) => {
      var v;
      return n.hasMore && /* @__PURE__ */ e.h(
        "button",
        {
          onClick: (N) => {
            N.stopPropagation(), a();
          },
          disabled: n.inflight,
          className: "w-full text-left px-3 py-2 text-xs text-[var(--color-text-muted)] hover:bg-white/5 disabled:opacity-60"
        },
        n.inflight ? "Loading…" : `Load more (${Math.max(0, (n.total || 0) - (((v = n.sessions) == null ? void 0 : v.length) || 0))} remaining)`
      );
    };
    let z;
    if (b === "automated") {
      const n = Oe;
      !n.groups && n.status === "error" ? z = /* @__PURE__ */ e.h(ee, { message: n.error, onRetry: () => X(d, { force: !0 }) }) : n.groups ? n.groups.length === 0 ? z = /* @__PURE__ */ e.h("div", { className: "px-3 py-3 text-xs text-[var(--color-text-muted)]" }, se ? "Still indexing sessions…" : "No automated sessions.") : z = /* @__PURE__ */ e.h(e.React.Fragment, null, n.status === "error" && /* @__PURE__ */ e.h(ee, { message: n.error, onRetry: () => X(d, { force: !0 }) }), n.groups.map((a) => {
        const v = !!V[a.job], N = v ? Q(h(d, "automated", a.job)) : null;
        return /* @__PURE__ */ e.h("div", { key: a.job, className: "border-b border-[var(--color-border)] last:border-0 min-w-0" }, /* @__PURE__ */ e.h(
          "button",
          {
            onClick: (L) => {
              L.stopPropagation(), te((q) => ({ ...q, [a.job]: !q[a.job] })), v || M(d, "automated", a.job, { force: !0 });
            },
            "aria-expanded": v,
            className: "w-full min-w-0 text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-white/5"
          },
          /* @__PURE__ */ e.h("span", { className: "text-[var(--color-text-muted)] shrink-0" }, v ? "▾" : "▸"),
          /* @__PURE__ */ e.h("span", { className: "truncate min-w-0 flex-1 text-[var(--color-text-primary)]" }, a.job),
          /* @__PURE__ */ e.h("span", { className: "shrink-0 text-[10px] text-[var(--color-text-muted)]" }, K(a.count))
        ), v && N && /* @__PURE__ */ e.h("div", { className: "pl-3 min-w-0" }, !N.sessions && N.status === "error" ? /* @__PURE__ */ e.h(ee, { message: N.error, onRetry: () => M(d, "automated", a.job, { force: !0 }) }) : N.sessions ? /* @__PURE__ */ e.h(e.React.Fragment, null, xe(N.sessions).map(ve), ye(N, () => M(d, "automated", a.job, { more: !0 }))) : /* @__PURE__ */ e.h(ce, null)));
      })) : z = /* @__PURE__ */ e.h(ce, null);
    } else !R.sessions && R.status === "error" ? z = /* @__PURE__ */ e.h(ee, { message: R.error, onRetry: () => M(d, b, null, { force: !0 }) }) : R.sessions ? z = /* @__PURE__ */ e.h(e.React.Fragment, null, R.status === "error" && /* @__PURE__ */ e.h(ee, { message: R.error, onRetry: () => M(d, b, null, { force: !0 }) }), R.sessions.length === 0 && de.length === 0 && R.status !== "error" && /* @__PURE__ */ e.h("div", { className: "px-3 py-3 text-xs text-[var(--color-text-muted)]" }, se ? "Still indexing sessions…" : b === "mine" ? "No sessions started from here yet." : "No previous sessions for this project."), xe(R.sessions).map(ve), ye(R, () => M(d, b, null, { more: !0 }))) : z = de.length ? null : /* @__PURE__ */ e.h(ce, null);
    const oe = D == null ? void 0 : D.counts, Te = oe ? oe[b] : void 0;
    return /* @__PURE__ */ e.h(e.React.Fragment, null, /* @__PURE__ */ e.h(
      "button",
      {
        ref: ae,
        onMouseEnter: Re,
        onMouseLeave: we,
        onClick: (n) => {
          n.stopPropagation(), le(), u();
        },
        className: "w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/[0.06] cursor-pointer text-left"
      },
      /* @__PURE__ */ e.h(F, { iconName: t.icon, color: t.color }),
      /* @__PURE__ */ e.h("span", { className: "flex-1 text-[13px] text-[var(--color-text-primary)]" }, t.label),
      w ? /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 text-[var(--color-text-muted)] opacity-60", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" }, /* @__PURE__ */ e.h("path", { d: "M9 6l6 6-6 6" })) : /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 text-[var(--color-accent)] opacity-60", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" }, /* @__PURE__ */ e.h("path", { d: "M12 5v14M5 12h14" }))
    ), l && w && c(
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
              n.stopPropagation(), le(), u();
            },
            title: "New session",
            "aria-label": `Start new ${t.label} session`,
            className: "w-full text-left px-3 py-2 text-xs text-[var(--color-accent)] hover:bg-white/5 border-b border-[var(--color-border)] flex items-center gap-1.5 min-w-0"
          },
          /* @__PURE__ */ e.h("svg", { className: "w-3 h-3 shrink-0", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2" }, /* @__PURE__ */ e.h("path", { d: "M12 5v14M5 12h14" })),
          /* @__PURE__ */ e.h("span", { className: "font-medium truncate" }, "New Session"),
          /* @__PURE__ */ e.h("span", { className: "ml-auto shrink-0 text-[10px] text-[var(--color-text-muted)]" }, K(Te))
        ),
        /* @__PURE__ */ e.h("div", { role: "tablist", "aria-label": "Session origin", className: "flex border-b border-[var(--color-border)] text-[11px]" }, H.map(([n, a]) => /* @__PURE__ */ e.h(
          "button",
          {
            key: n,
            role: "tab",
            "aria-selected": b === n,
            onClick: (v) => {
              v.stopPropagation(), W(n);
            },
            className: `flex-1 min-w-0 px-2 py-1.5 truncate ${b === n ? "text-[var(--color-accent)] border-b-2 border-[var(--color-accent)]" : "text-[var(--color-text-muted)] hover:bg-white/5"}`
          },
          a,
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
              onClick: (a) => {
                a.stopPropagation(), le(), s(n.id);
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
    onToggleAgent: u
  }) {
    const [E, s] = y(!1), g = $(null), k = $(0), l = $(!1), C = m(() => {
      clearTimeout(g.current), g.current = setTimeout(() => {
        !l.current && k.current === 0 && s(!1);
      }, 150);
    }, []), T = m(() => {
      l.current = !0, clearTimeout(g.current), s(!0), fe.forEach(ie);
    }, []), B = m(() => {
      l.current = !1, C();
    }, [C]), b = m(() => {
      k.current += 1, clearTimeout(g.current);
    }, []), W = m(() => {
      k.current = Math.max(0, k.current - 1), k.current === 0 && !l.current && C();
    }, [C]);
    p(() => () => clearTimeout(g.current), []);
    const V = (r == null ? void 0 : r.length) || 0, te = m((w, I = null, j = null) => {
      if (typeof o == "function") {
        o(w, I, j);
        return;
      }
      _(w, I, j, { aiAgents: t }).catch(() => {
      });
    }, [o, t]), ae = m((w) => {
      if (typeof u == "function") {
        u(w);
        return;
      }
      x().openTerminal(w);
    }, [u]), ne = Ce(t || []).map((I) => ({
      key: I.type,
      label: I.label || I.type,
      icon: I.icon,
      color: I.color,
      action: () => te(I.type)
    })), Z = {};
    (r || []).forEach((w) => {
      w.type && w.agent_session_id && (Z[`${w.type}:${w.agent_session_id}`] = w.id);
    });
    const d = {
      runningAgentSessionMap: Z,
      liveAgentSessions: r,
      onOpenRunningAgentSession: (w) => {
        s(!1), ae(w);
      },
      onFlyoutEnter: b,
      onFlyoutLeave: W
    };
    return /* @__PURE__ */ e.h("div", { className: "relative", onMouseEnter: T, onMouseLeave: B }, /* @__PURE__ */ e.h(
      "button",
      {
        onClick: () => s((w) => !w),
        className: "px-3 py-1 text-xs rounded transition-colors cursor-pointer text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-white/5"
      },
      "Agents",
      V > 0 && /* @__PURE__ */ e.h("span", { className: "ml-1.5 inline-flex items-center justify-center min-w-[16px] h-[16px] rounded-full text-[9px] font-bold px-1 bg-[var(--color-accent)]/20 text-[var(--color-accent)]" }, V)
    ), E && /* @__PURE__ */ e.h(
      "div",
      {
        className: "absolute left-0 top-full mt-2 z-50 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg shadow-2xl p-2",
        style: { minWidth: 280, maxWidth: 360 }
      },
      ne.map((w) => /* @__PURE__ */ e.h(
        Me,
        {
          key: w.key,
          launcher: w,
          onLaunch: () => {
            s(!1), w.action();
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
  De as default,
  De as register
};
