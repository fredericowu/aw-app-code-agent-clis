// Pure helper (no React, no fetch) so it can be unit-tested under plain node.
//
// Revalidating a view re-fetches only page 1. Replacing the list with it would
// throw away every row the user paged in (and snap the scroll position), so
// keep the already-loaded rows that are OLDER than the fresh page's last row.
// Loaded rows newer than that boundary but absent from the fresh page were
// hidden/removed server-side and are dropped.
export function mergeRevalidated(old, fresh, freshHasMore) {
  const oldRows = Array.isArray(old?.sessions) ? old.sessions : [];
  const freshRows = fresh || [];
  if (!oldRows.length || !freshRows.length || !freshHasMore) {
    return { sessions: freshRows, hasMore: !!freshHasMore };
  }
  const last = freshRows[freshRows.length - 1];
  const seen = new Set(freshRows.map((s) => s.session_id));
  const tail = oldRows.filter((s) => !seen.has(s.session_id)
    && (s.updated_at < last.updated_at
      || (s.updated_at === last.updated_at && s.session_id < last.session_id)));
  return { sessions: [...freshRows, ...tail], hasMore: tail.length ? !!old.hasMore : true };
}

// A hidden session belongs to exactly one of mine/automated/unknown (plus
// "all"), so only its own bucket and "all" shrink - not every tab's badge.
export function dropCount(counts, origin) {
  const bucket = origin === 'interactive' ? 'mine'
    : (origin === 'runner' || origin === 'headless') ? 'automated' : 'unknown';
  return Object.fromEntries(Object.entries(counts).map(
    ([k, v]) => [k, (k === bucket || k === 'all') ? Math.max(0, v - 1) : v]));
}
