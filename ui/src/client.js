// Framework-free client core (same shape as aw-app-template's client.js) —
// talks to this app's own /agent-sessions and /clis endpoints (routes.py).
//
//   apiUrl:    (sub) => string   e.g. sub="/agent-sessions" -> ".../api/apps/code-agent-clis/agent-sessions"
//   fetchImpl: (path, init) => Promise<Response>

export function createClient({ apiUrl, fetchImpl = fetch }) {
  async function listClis() {
    const res = await fetchImpl(apiUrl('/clis'));
    if (!res.ok) throw new Error(`GET /clis -> ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  }

  async function buildCommand(payload) {
    const res = await fetchImpl(apiUrl('/build-command'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {}),
    });
    if (!res.ok) throw new Error(`POST /build-command -> ${res.status}`);
    return res.json();
  }

  // No-arg call keeps the legacy bare-array contract (TerminalWindow.jsx,
  // MobileApp.jsx both still fetch this way). Passing any of limit / origin /
  // job / beforeId opts into the envelope
  // { sessions, total, hasMore, counts, index } — origin is mine|automated|all,
  // (before, beforeId) is the compound paging cursor, signal aborts the call.
  async function listSessions(type, { limit, before, beforeId, origin, job, signal } = {}) {
    let qs = `type=${encodeURIComponent(type)}`;
    if (limit != null) qs += `&limit=${encodeURIComponent(limit)}`;
    if (before != null) qs += `&before=${encodeURIComponent(before)}`;
    if (beforeId != null) qs += `&before_id=${encodeURIComponent(beforeId)}`;
    if (origin != null) qs += `&origin=${encodeURIComponent(origin)}`;
    if (job != null) qs += `&job=${encodeURIComponent(job)}`;
    const res = await fetchImpl(apiUrl(`/agent-sessions?${qs}`), signal ? { signal } : undefined);
    if (!res.ok) throw new Error(`GET /agent-sessions -> ${res.status}`);
    const data = await res.json();
    const legacy = limit == null && origin == null && job == null && beforeId == null;
    if (legacy) return Array.isArray(data) ? data : [];
    const c = data?.counts || {};
    const n = (v) => (typeof v === 'number' ? v : 0);
    return {
      sessions: Array.isArray(data?.sessions) ? data.sessions : [],
      total: typeof data?.total === 'number' ? data.total : 0,
      hasMore: !!data?.has_more,
      counts: { mine: n(c.mine), automated: n(c.automated), unknown: n(c.unknown), all: n(c.all) },
      index: { done: n(data?.index?.done), total: n(data?.index?.total) },
    };
  }

  // Per-job tallies for the Automated view: { groups: [{ job, count, latest }], index }.
  async function listGroups(type, { origin = 'automated', signal } = {}) {
    const qs = `type=${encodeURIComponent(type)}&origin=${encodeURIComponent(origin)}`;
    const res = await fetchImpl(apiUrl(`/agent-sessions/groups?${qs}`), signal ? { signal } : undefined);
    if (!res.ok) throw new Error(`GET /agent-sessions/groups -> ${res.status}`);
    const data = await res.json();
    return {
      groups: Array.isArray(data?.groups) ? data.groups : [],
      index: { done: data?.index?.done || 0, total: data?.index?.total || 0 },
    };
  }

  async function hideSession(type, sessionId, { restore = false } = {}) {
    const qs = `type=${encodeURIComponent(type)}${restore ? '&restore=1' : ''}`;
    const res = await fetchImpl(apiUrl(`/agent-sessions/${encodeURIComponent(sessionId)}?${qs}`), {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`DELETE /agent-sessions/${sessionId} -> ${res.status}`);
    return res.json();
  }

  return { listClis, buildCommand, listSessions, listGroups, hideSession };
}
