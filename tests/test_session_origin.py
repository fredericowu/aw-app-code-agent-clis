"""Origin classification, filtering, paging, counts and the index, against
real on-disk fixtures per CLI (HOME is redirected to a tmp dir).

Run: python3 -m pytest tests/test_session_origin.py -q
"""
from __future__ import annotations

import json
import sqlite3
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from code_agent_clis_app import routes as routes_mod  # noqa: E402
from code_agent_clis_app import sessions as sm  # noqa: E402
from code_agent_clis_app.sessions import SessionStore  # noqa: E402


class _Row:
    def __init__(self, d):
        self._mapping = d


class FakeDb:
    def __init__(self):
        self.conn = sqlite3.connect(":memory:", check_same_thread=False)
        self.conn.row_factory = sqlite3.Row

    def create(self, name, cols):
        self.conn.execute(f'CREATE TABLE IF NOT EXISTS "{name}" ({cols})')
        self.conn.commit()

    def execute(self, name, sql, params=None):
        stmt = sql.replace("{table}", f'"{name}"')
        cur = self.conn.execute(stmt, params or {})
        self.conn.commit()
        if stmt.strip().lower().startswith("select"):
            return [_Row(dict(r)) for r in cur.fetchall()]
        return cur


class FakeCtx:
    def __init__(self):
        self.db = FakeDb()


WRAPPER = ("[SYSTEM]\nExecution context for this turn: X=1\n\n[SYSTEM]\n"
           "You are a **Coder** - the Dev Team agent.\n\n[USER]\n"
           "Kanban handoff abc123\nStage: build\n")
TELEGRAM = "/aw-agent-telegram\nCONTEXT:\n- source: telegram\nUSER_MESSAGE:\nhello there\n"


def _claude(home: Path, name: str, entrypoint: str, text: str, mtime: float, sub=False,
            compact=True):
    d = home / ".claude" / "projects" / "-proj"
    if sub:
        d = d / "parent-uuid" / "subagents"
    d.mkdir(parents=True, exist_ok=True)
    p = d / f"{name}.jsonl"
    recs = [
        {"type": "queue-operation", "operation": "enqueue", "content": text},
        {"type": "user", "entrypoint": entrypoint, "message": {"role": "user", "content": text}},
    ]
    p.write_text("\n".join(json.dumps(r, separators=(",", ":") if compact else None) for r in recs) + "\n")
    import os
    os.utime(p, (mtime, mtime))


def _codex(home: Path, rows):
    d = home / ".codex"
    d.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(d / "state_5.sqlite")
    c.execute("CREATE TABLE threads (id TEXT, title TEXT, source TEXT, archived INT,"
              " created_at INT, updated_at INT)")
    c.executemany("INSERT INTO threads VALUES (?,?,?,?,?,?)", rows)
    c.commit()
    c.close()


@pytest.fixture
def home(tmp_path, monkeypatch):
    monkeypatch.setenv("HOME", str(tmp_path))
    monkeypatch.delenv("XDG_DATA_HOME", raising=False)
    return tmp_path


@pytest.fixture
def store():
    return SessionStore(FakeCtx())


@pytest.fixture
def client(store):
    return TestClient(routes_mod.build_routes(store))


def _ids(body):
    return [s["session_id"] for s in body["sessions"]]


def _seed_claude(home):
    _claude(home, "mine-1", "cli", "fix my login bug", 1000)
    _claude(home, "run-1", "sdk-cli", WRAPPER, 3000)
    _claude(home, "tg-1", "sdk-cli", TELEGRAM, 2000)
    _claude(home, "bare-1", "sdk-cli", "plain headless prompt", 2500)
    _claude(home, "sub-1", "sdk-cli", WRAPPER, 4000, sub=True)


# --- one fixture per CLI and origin ---------------------------------------

def test_claude_origin_per_entrypoint_and_wrapper_and_subagents_excluded(home, client):
    _seed_claude(home)
    body = client.get("/agent-sessions", params={"type": "claude", "limit": 50}).json()
    by = {s["session_id"]: s for s in body["sessions"]}
    assert "sub-1" not in by
    assert by["mine-1"]["origin"] == "interactive"
    assert by["run-1"]["origin"] == "runner" and by["run-1"]["job"] == "Coder"
    assert by["tg-1"]["origin"] == "runner" and by["tg-1"]["job"] == "aw-agent-telegram"
    assert by["bare-1"]["origin"] == "headless"
    assert body["counts"] == {"mine": 1, "automated": 3, "unknown": 0, "all": 4}
    assert body["index"] == {"done": 4, "total": 4}


def test_codex_source_cli_vscode_interactive_exec_automated(home, client):
    _codex(home, [
        ("c-cli", "refactor the parser", "cli", 0, 10, 10),
        ("c-vs", "explain this", "vscode", 0, 11, 11),
        ("c-exec-w", WRAPPER, "exec", 0, 12, 12),
        ("c-exec-b", "bare exec", "exec", 0, 13, 13),
        ("c-none", None, None, 0, 14, 14),
    ])
    body = client.get("/agent-sessions", params={"type": "codex", "limit": 50}).json()
    by = {s["session_id"]: s for s in body["sessions"]}
    assert by["c-cli"]["origin"] == by["c-vs"]["origin"] == "interactive"
    assert by["c-exec-w"]["origin"] == "runner"
    assert by["c-exec-b"]["origin"] == "headless"
    assert by["c-none"]["origin"] == "unknown"
    # the wrapper never reaches the wire as a multi-KB title
    assert len(by["c-exec-w"]["name"]) <= sm.NAME_MAX + 1
    assert by["c-exec-w"]["name"].startswith("Kanban handoff")
    assert body["counts"]["mine"] == 2 and body["counts"]["automated"] == 2


def test_opencode_wrapper_rule(home, client):
    d = home / ".local" / "share" / "opencode"
    d.mkdir(parents=True)
    c = sqlite3.connect(d / "opencode.db")
    c.execute("CREATE TABLE session (id TEXT, title TEXT, parent_id TEXT,"
              " time_created INT, time_updated INT, time_archived INT)")
    c.executemany("INSERT INTO session VALUES (?,?,?,?,?,?)", [
        ("o-me", "my own task", None, 1000, 1000, None),
        ("o-run", WRAPPER, None, 2000, 2000, None),
    ])
    c.commit(); c.close()
    body = client.get("/agent-sessions", params={"type": "opencode", "limit": 10}).json()
    by = {s["session_id"]: s["origin"] for s in body["sessions"]}
    assert by == {"o-me": "interactive", "o-run": "runner"}


def test_copilot_wrapper_rule(home, client):
    d = home / ".copilot"
    d.mkdir()
    c = sqlite3.connect(d / "session-store.db")
    c.execute("CREATE TABLE sessions (id TEXT, cwd TEXT, summary TEXT,"
              " created_at INT, updated_at INT)")
    c.executemany("INSERT INTO sessions VALUES (?,?,?,?,?)", [
        ("p-me", "/w", "write docs", 1, 1), ("p-run", "/w", TELEGRAM, 2, 2)])
    c.commit(); c.close()
    body = client.get("/agent-sessions", params={"type": "copilot", "limit": 10}).json()
    by = {s["session_id"]: s["origin"] for s in body["sessions"]}
    assert by == {"p-me": "interactive", "p-run": "runner"}


def test_antigravity_is_unknown_and_only_in_all(home, client):
    d = home / ".gemini" / "antigravity-cli" / "cache"
    d.mkdir(parents=True)
    (d / "last_conversations.json").write_text(json.dumps({"/w/proj": "conv-1"}))
    for origin, n in (("mine", 0), ("automated", 0), ("all", 1)):
        body = client.get("/agent-sessions",
                          params={"type": "antigravity", "limit": 10, "origin": origin}).json()
        assert len(body["sessions"]) == n
    assert body["sessions"][0]["origin"] == "unknown"
    assert body["counts"]["unknown"] == 1


def test_cursor_has_no_sessions(home, client):
    body = client.get("/agent-sessions", params={"type": "cursor", "limit": 10}).json()
    assert body["sessions"] == [] and body["counts"]["all"] == 0


# --- filters, counts, hidden -----------------------------------------------

def test_origin_filters_and_job_filter(home, client):
    _seed_claude(home)
    q = lambda **p: client.get("/agent-sessions", params={"type": "claude", "limit": 50, **p}).json()
    assert _ids(q(origin="mine")) == ["mine-1"]
    assert q(origin="mine")["total"] == 1
    assert set(_ids(q(origin="automated"))) == {"run-1", "tg-1", "bare-1"}
    assert set(_ids(q(origin="all"))) == {"mine-1", "run-1", "tg-1", "bare-1"}
    assert _ids(q(origin="automated", job="Coder")) == ["run-1"]


def test_hidden_respected_in_counts_and_lists(home, client, store):
    _seed_claude(home)
    store.hide_session("claude", "mine-1")
    store.hide_session("claude", "run-1")
    body = client.get("/agent-sessions", params={"type": "claude", "limit": 50}).json()
    assert body["counts"] == {"mine": 0, "automated": 2, "unknown": 0, "all": 2}
    assert body["index"]["total"] == 2
    assert _ids(client.get("/agent-sessions", params={
        "type": "claude", "limit": 50, "origin": "mine"}).json()) == []


def test_groups_endpoint(home, client):
    _seed_claude(home)
    _claude(home, "run-2", "sdk-cli", WRAPPER, 3500)
    g = client.get("/agent-sessions/groups", params={"type": "claude"}).json()
    assert g["groups"][0] == {"job": "Coder", "count": 2, "latest": 3500.0}
    assert {x["job"] for x in g["groups"]} == {"Coder", "aw-agent-telegram", "plain headless prompt"}


# --- paging ----------------------------------------------------------------

def test_tie_safe_paging_has_no_gap_or_duplicate(home, client):
    # Eleven sessions sharing ONE mtime: the old float cursor dropped them.
    for i in range(11):
        _claude(home, f"t-{i:02d}", "cli", f"task {i}", 5000)
    seen, cursor = [], {}
    while True:
        body = client.get("/agent-sessions", params={
            "type": "claude", "limit": 4, "origin": "mine", **cursor}).json()
        seen += _ids(body)
        if not body["has_more"]:
            break
        last = body["sessions"][-1]
        cursor = {"before": last["updated_at"], "before_id": last["session_id"]}
    assert sorted(seen) == [f"t-{i:02d}" for i in range(11)]
    assert len(seen) == len(set(seen))


def test_filtered_paging_across_pages_with_thousands_of_automated_rows(home, client):
    for i in range(30):
        _claude(home, f"r-{i:02d}", "sdk-cli", WRAPPER, 9000 + i)
    _claude(home, "only-mine", "cli", "my single launch", 100)
    body = client.get("/agent-sessions", params={"type": "claude", "limit": 5, "origin": "mine"}).json()
    assert _ids(body) == ["only-mine"] and body["total"] == 1 and not body["has_more"]


# --- legacy contract -------------------------------------------------------

def test_no_arg_call_is_a_bare_array_of_four_key_rows(home, client):
    _seed_claude(home)
    body = client.get("/agent-sessions", params={"type": "claude"}).json()
    assert isinstance(body, list) and len(body) == 4
    assert all(set(r) == {"session_id", "name", "created_at", "updated_at"} for r in body)
    assert client.get("/agent-sessions", params={"type": "nope"}).json() == []


# --- index -----------------------------------------------------------------

def test_index_survives_a_new_store_and_rebuilds_when_dropped(home):
    _seed_claude(home)
    ctx = FakeCtx()
    a = SessionStore(ctx)
    a.query("claude", limit=10)
    n = ctx.db.conn.execute('SELECT count(*) FROM "app__code-agent-clis__session_index"').fetchone()[0]
    assert n == 4
    ctx.db.conn.execute('DELETE FROM "app__code-agent-clis__session_index"')  # rebuildable
    assert SessionStore(ctx).query("claude", limit=10)["counts"]["mine"] == 1


def test_budget_exhaustion_reports_progress_then_finishes_in_background(home, monkeypatch):
    _seed_claude(home)
    st = SessionStore(FakeCtx())
    st.budget_s = -1.0  # nothing classified in the foreground
    body = st.query("claude", limit=10)
    assert body["index"]["done"] < body["index"]["total"]  # never reads as a false zero
    assert body["counts"]["all"] == 4 and body["counts"]["mine"] == 0
    for t in st._bg_threads:
        t.join(5)
    st.budget_s = 1.5
    body = st.query("claude", limit=10)
    assert body["index"] == {"done": 4, "total": 4} and body["counts"]["mine"] == 1


def test_changed_mtime_reclassifies_that_session(home, store):
    _claude(home, "x", "sdk-cli", "headless thing", 100)
    assert store.query("claude", limit=5, origin="mine")["total"] == 0
    _claude(home, "x", "cli", "now typed", 200)
    assert store.query("claude", limit=5, origin="mine")["total"] == 1


def test_display_name_is_one_function_strip_and_truncate():
    assert sm._display_name(WRAPPER) == "Kanban handoff abc123"
    assert sm._display_name("x" * 200) == "x" * 60 + "…"
    assert sm._display_name("<local-command-caveat>c</local-command-caveat>") is None


@pytest.mark.parametrize("compact", [True, False])
def test_claude_classification_accepts_any_json_whitespace(home, store, compact):
    _claude(home, "w", "sdk-cli", WRAPPER, 100, compact=compact)
    body = store.query("claude", limit=5)
    assert body["sessions"][0]["origin"] == "runner"
    assert body["sessions"][0]["job"] == "Coder"


def test_other_group_round_trips_through_the_job_filter(home, store):
    _claude(home, "m", "cli", "typed by a human", 100)
    groups = store.groups("claude", origin="mine")["groups"]
    assert groups[0]["job"] == "other" and groups[0]["count"] == 1
    body = store.query("claude", limit=5, origin="mine", job="other")
    assert [s["session_id"] for s in body["sessions"]] == ["m"]


# --- card 43c5bf3b follow-ups -------------------------------------------------

def test_command_name_tags_become_a_clean_label():
    from code_agent_clis_app.sessions import _display_name
    raw = ("<command-name>/login</command-name>\n<command-message>login</command-message>\n"
           "<command-args></command-args>")
    assert _display_name(raw) == "/login"
    assert _display_name("<command-name>/lo") == "/lo"  # truncated tag, no markup left


def test_copilot_discovery_falls_back_to_session_state_dirs(tmp_path, monkeypatch):
    """session-store.db is only written once a session has turns; the
    session-state/<id>/workspace.yaml is always there."""
    from code_agent_clis_app import sessions
    d = tmp_path / ".copilot" / "session-state" / "22cb0423-1aff"
    d.mkdir(parents=True)
    (d / "workspace.yaml").write_text(
        "id: 22cb0423-1aff\ncwd: /opt/aw-workspace\nrepository: x/y\n"
        "created_at: 2026-10-07T17:41:07.301Z\nupdated_at: 2026-10-07T17:41:07.322Z\n")
    monkeypatch.setenv("HOME", str(tmp_path))
    out = sessions._copilot_sessions()
    assert [s["session_id"] for s in out] == ["22cb0423-1aff"]
    assert out[0]["name"] == "aw-workspace" and out[0]["updated_at"] > 1.7e9
