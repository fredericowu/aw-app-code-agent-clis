"""code-agent-clis's mode-agnostic FastAPI sub-app (same dual-mode shape as
aw-app-template — see ``docs/knowledge_base/docs/architecture/
adr-app-front-back-routes-dual-mode.md``), mounted by ``ctx.routes.register``
at ``/api/apps/code-agent-clis``.

Replaces the aw-workspace core stub that used to live at
``/api/v2/agent-sessions`` (always returned ``[]`` — see MIGRATION.md and the
2026-08-03 decision to decouple Terminals+AgentsNav's session-history piece
out of core into this app, which is the one that actually installs the CLIs
and therefore is the one that can discover their on-disk sessions).

  GET    /clis                                                   (CLI definitions & flags)
  POST   /build-command                                          (build launch/resume/insecure cmd)
  GET    /agent-sessions?type=<claude|codex|copilot|cursor|antigravity|opencode>
                         [&limit=<1-200>&before=<updated_at>&before_id=<session_id>]
                         [&origin=<mine|automated|all>&job=<key>]
  GET    /agent-sessions/groups?type=<...>[&origin=automated]    (per-job tallies)
  DELETE /agent-sessions/{session_id}?type=<...>&restore=<0|1>   (soft delete)
  PUT    /agent-sessions/{session_id}?type=<...>   {name}        (rename override)

Without ``limit``, the response is the bare array it always was — a hard
back-compat constraint: ``aw-workspace-ui``'s ``TerminalWindow.jsx:750`` and
``MobileApp.jsx:1282`` both parse it as a plain list with no param. With
``limit``, the response is the envelope ``{sessions, total, has_more}``, and
only the requested page gets its (expensive, on-disk) name resolved — see
``sessions.py::SessionStore.list_sessions``.
"""

from __future__ import annotations

from fastapi import Body, FastAPI, Query

from .clis import (
    build_agent_command,
    get_cli,
    is_insecure_command,
    list_clis,
)
from .sessions import AGENT_TYPES, SessionStore


def build_routes(store: SessionStore) -> FastAPI:
    app = FastAPI(title="code-agent-clis")

    @app.get("/clis")
    async def get_agent_clis() -> list[dict]:
        return list_clis()

    @app.post("/build-command")
    async def post_build_command(data: dict = Body(default={})) -> dict:
        agent_type = (data.get("type") or "").strip()
        resume_session_id = data.get("resume_session_id")
        session_id = data.get("session_id")
        cli = get_cli(agent_type)
        if "is_insecure" in data and data.get("is_insecure") is not None:
            is_insecure = bool(data.get("is_insecure"))
        elif resume_session_id:
            is_insecure = False
        else:
            is_insecure = bool(cli and cli.get("default_insecure_on_create"))
        command, resolved_id = build_agent_command(
            agent_type,
            resume_session_id=resume_session_id,
            is_insecure=is_insecure,
            session_id=session_id,
        )
        return {
            "type": agent_type,
            "label": cli["label"] if cli else agent_type,
            "command": command,
            "session_id": resolved_id,
            "insecure": is_insecure_command(command, agent_type),
        }

    # Plain ``def`` (not ``async def``): discovery and the index read are
    # blocking IO, so FastAPI runs them in its threadpool instead of
    # stalling the worker's event loop for every other request.
    @app.get("/agent-sessions")
    def list_agent_sessions(
        type: str = Query(...),
        limit: int | None = Query(None, ge=1, le=200),
        before: float | None = Query(None),
        before_id: str | None = Query(None),
        origin: str | None = Query(None, pattern="^(mine|automated|all)$"),
        job: str | None = Query(None, max_length=80),
    ) -> list[dict] | dict:
        # No ``limit`` AND no filter = the legacy bare array; any new param
        # opts into the envelope.
        legacy = limit is None and origin is None and job is None and before_id is None
        if type not in AGENT_TYPES:
            if legacy:
                return []
            return {"sessions": [], "total": 0, "has_more": False,
                    "counts": {"mine": 0, "automated": 0, "unknown": 0, "all": 0},
                    "index": {"done": 0, "total": 0}}
        if legacy:
            return store.list_sessions(type)
        return store.query(type, limit=limit, before=before, before_id=before_id,
                           origin=origin, job=job)

    @app.get("/agent-sessions/groups")
    def list_agent_session_groups(
        type: str = Query(...),
        origin: str = Query("automated", pattern="^(mine|automated)$"),
    ) -> dict:
        if type not in AGENT_TYPES:
            return {"groups": [], "index": {"done": 0, "total": 0}}
        return store.groups(type, origin=origin)

    @app.delete("/agent-sessions/{session_id}")
    async def hide_agent_session(session_id: str, type: str = Query(...),
                                  restore: int = Query(0)) -> dict:
        store.hide_session(type, session_id, restore=bool(restore))
        return {"success": True, "id": session_id, "visible": bool(restore)}

    @app.put("/agent-sessions/{session_id}")
    async def rename_agent_session(session_id: str, type: str = Query(...),
                                    data: dict = Body(...)) -> dict:
        if type not in AGENT_TYPES:
            return {"success": False, "error": "unknown type"}
        name = (data.get("name") or "").strip()
        if not name:
            return {"success": False, "error": "name required"}
        store.rename_session(type, session_id, name)
        return {"success": True, "id": session_id, "name": name}

    return app
