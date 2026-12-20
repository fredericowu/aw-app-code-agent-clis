"""Release-contract regressions for every CLI managed by this app."""

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent


def test_manifest_declares_all_supported_clis_and_real_installers():
    manifest = json.loads((ROOT / "aw-app.json").read_text())
    declared = {
        item["name"]: item["installer"]
        for item in manifest["contributes"]["system_clis"]
    }
    assert declared == {
        "claude": "scripts/install_claude.sh",
        "codex": "scripts/install_codex.sh",
        "copilot": "scripts/install_copilot.sh",
        "cursor-agent": "scripts/install_cursor.sh",
        "agy": "scripts/install_antigravity.sh",
        "opencode": "scripts/install_opencode.sh",
    }
    assert all((ROOT / path).is_file() for path in declared.values())
    opencode_installer = (ROOT / declared["opencode"]).read_text()
    assert "https://opencode.ai/install" in opencode_installer
    assert "npm install -g opencode-ai" not in opencode_installer
    assert 'OPENCODE_HOME="$AW_HOME/opencode-cli"' in opencode_installer
    assert 'HOME="$OPENCODE_HOME" bash' in opencode_installer
    assert 'HOME="$OPENCODE_HOME" "$OPENCODE_BIN" --version' in opencode_installer


def test_the_terminal_launcher_is_not_contributed_here_any_more():
    """The plain-terminal row lives in aw-app-terminal now (card 4185bf3b).

    Asserted against the BUILT bundle, not the source: the source still
    *mentions* core's terminal props in comments explaining why it ignores
    them, and comments are what a source-level grep would trip over. The
    bundle is also what actually ships.
    """
    bundle = (ROOT / "ui" / "dist" / "code-agent-clis.js").read_text()
    for gone in ("New Terminal", "No running terminals.", "onCreateTerminal",
                 "onToggleTerminal", "onCloseTerminal", "Close terminal"):
        assert gone not in bundle, f"{gone!r} is still in the shipped bundle"


def test_the_agents_badge_counts_agent_sessions_only():
    # The badge used to be agentSessions + terminals, so "Agents 3" could mean
    # two CLI sessions and a shell. Terminals are aw-app-terminal's row now.
    source = (ROOT / "ui" / "src" / "plugin.jsx").read_text()
    assert "const totalCount = agentSessions?.length || 0;" in source
    assert "(terminals?.length || 0)" not in source


def test_manifest_requires_the_terminal_app():
    manifest = json.loads((ROOT / "aw-app.json").read_text())
    deps = manifest["dependencies"]["apps"]
    terminal = next((d for d in deps if d["id"] == "terminal"), None)
    assert terminal is not None, "the Terminal launcher moved to aw-app-terminal — declare it"
    # required: a workspace that installs this app must still get a terminal
    # launcher. The reconciler installs required deps first and keeps them
    # loaded (src/apps/reconciler.py).
    assert terminal["required"] is True
    assert terminal["version"].startswith(">=")
    assert terminal.get("reason")


def test_frontend_bundle_keeps_existing_agents_and_adds_antigravity():
    source = (ROOT / "ui" / "src" / "plugin.jsx").read_text()
    bundle = (ROOT / "ui" / "dist" / "code-agent-clis.js").read_text()
    for agent_type in ("claude", "codex", "copilot", "cursor", "antigravity"):
        assert f"'{agent_type}'" in source
        assert agent_type in bundle
    assert "Antigravity" in source
    assert "Antigravity" in bundle
    assert "agy" in source
    assert "agy" in bundle
    assert "__awCodeAgentClis" in bundle
    assert "__awTerminal" in bundle
    assert "--dangerously-skip-permissions" in bundle
    assert "--conversation" in bundle


def test_frontend_bundle_ships_opencode():
    source = (ROOT / "ui" / "src" / "clis.js").read_text()
    plugin = (ROOT / "ui" / "src" / "plugin.jsx").read_text()
    bundle = (ROOT / "ui" / "dist" / "code-agent-clis.js").read_text()
    assert "type: 'opencode'" in source
    assert "'opencode'" in plugin
    for needle in ('type: "opencode"', 'command: "opencode"', 'insecureFlag: "--auto"',
                   'resumeFlag: "--session"'):
        assert needle in bundle, f"{needle!r} missing from the shipped bundle"
    assert "OPENCODE_AGENT" in source  # injected into withManagedAgentClis


# --- PR #16 thread r4991130581: indexing poll must not discard paged rows ---

def _merge(old, fresh, has_more):
    import shutil
    import subprocess
    node = shutil.which("node")
    if not node:
        import pytest
        pytest.skip("node not installed")
    script = (
        f"import {{ mergeRevalidated }} from {json.dumps((ROOT / 'ui' / 'src' / 'merge.js').as_uri())};"
        f"console.log(JSON.stringify(mergeRevalidated({json.dumps(old)}, {json.dumps(fresh)}, {json.dumps(has_more)})));"
    )
    out = subprocess.run([node, "--input-type=module", "-e", script],
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def _rows(ids):
    return [{"session_id": f"s{i:03d}", "updated_at": 1000 - i} for i in ids]


def test_revalidation_keeps_rows_the_user_paged_in():
    old = {"sessions": _rows(range(150)), "hasMore": True}
    r = _merge(old, _rows(range(50)), True)
    assert len(r["sessions"]) == 150 and r["hasMore"] is True


def test_revalidation_drops_removed_rows_and_picks_up_new_ones():
    old = {"sessions": _rows(range(100)), "hasMore": True}
    fresh = [{"session_id": "new", "updated_at": 2000}] + _rows(range(1, 50))  # s000 gone
    ids = [s["session_id"] for s in _merge(old, fresh, True)["sessions"]]
    assert ids[0] == "new" and "s000" not in ids and len(ids) == 1 + 49 + 50


def test_revalidation_of_a_short_list_just_takes_the_fresh_page():
    old = {"sessions": _rows(range(150)), "hasMore": True}
    r = _merge(old, _rows(range(10)), False)
    assert len(r["sessions"]) == 10 and r["hasMore"] is False


# --- PR #16 LOW: hiding a session only shrinks its own origin bucket + all ---

def _drop(counts, origin):
    import shutil
    import subprocess
    node = shutil.which("node")
    if not node:
        import pytest
        pytest.skip("node not installed")
    script = (
        f"import {{ dropCount }} from {json.dumps((ROOT / 'ui' / 'src' / 'merge.js').as_uri())};"
        f"console.log(JSON.stringify(dropCount({json.dumps(counts)}, {json.dumps(origin)})));"
    )
    return json.loads(subprocess.run([node, "--input-type=module", "-e", script],
                                     capture_output=True, text=True, check=True).stdout)


def test_hiding_a_mine_session_leaves_automated_alone():
    c = {"mine": 5, "automated": 10, "unknown": 2, "all": 17}
    assert _drop(c, "interactive") == {"mine": 4, "automated": 10, "unknown": 2, "all": 16}


def test_hiding_a_runner_or_headless_session_shrinks_automated_only():
    c = {"mine": 5, "automated": 10, "unknown": 2, "all": 17}
    assert _drop(c, "runner")["automated"] == 9 and _drop(c, "headless")["mine"] == 5
