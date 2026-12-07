#!/usr/bin/env python3
"""Verify repository skill discovery and a transcript-free Codex recovery turn."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import selectors
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / ".agents/skills/barros-spatial/SKILL.md"
PROMPT = """$barros-spatial
@@Spatial;Activate
This is a read-only commissioning rehearsal in a fresh session. Follow the repository skill.
Open the discovered skill file with a shell read. Run the prescribed checkpoint recovery command.
Read the referenced work order and receipt. Return one JSON object. Copy the fields
resume_check, laboratory_version, last_verified_execution, next_authorized_action verbatim
from the command result. Set active_order_id to active_work_orders[0].id, and
active_order_state to active_work_orders[0].state. Set skill_file to the repository-relative
path of the skill read. Do not change files or start pending work.
"""


def discovery():
    with subprocess.Popen(["codex", "app-server", "--stdio"], cwd=ROOT, stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE, stderr=subprocess.DEVNULL) as server:
        def send(message):
            server.stdin.write((json.dumps(message) + "\n").encode())
            server.stdin.flush()

        try:
            send({"jsonrpc": "2.0", "id": 1, "method": "initialize",
                  "params": {"clientInfo": {"name": "barros-spatial-probe", "version": "1.0.0"}}})
            send({"jsonrpc": "2.0", "method": "initialized"})
            send({"jsonrpc": "2.0", "id": 2, "method": "skills/list",
                  "params": {"cwds": [str(ROOT)], "forceReload": True}})
            with selectors.DefaultSelector() as ready:
                ready.register(server.stdout, selectors.EVENT_READ)
                pending = b""
                while ready.select(timeout=15):
                    block = server.stdout.read1(65536)
                    if not block:
                        break
                    pending += block
                    while b"\n" in pending:
                        line, pending = pending.split(b"\n", 1)
                        message = json.loads(line)
                        if message.get("id") != 2:
                            continue
                        if "error" in message:
                            raise ValueError(f"skills/list returned {message['error']}")
                        for result in message["result"]["data"]:
                            for item in result["skills"]:
                                if item["name"] == "barros-spatial" and Path(item["path"]) == SKILL:
                                    return {"name": item["name"], "scope": item.get("scope"),
                                            "enabled": item.get("enabled"), "path": str(SKILL.relative_to(ROOT))}
                        raise ValueError("Repository-native skill is missing from skills/list")
            raise ValueError("Codex app-server did not return skills/list")
        finally:
            if server.poll() is None:
                server.terminate()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("receipt", type=Path)
    parser.add_argument("--discover-only", action="store_true")
    args = parser.parse_args()
    receipt = {"timestamp": datetime.now(timezone.utc).isoformat(), "status": "failed",
               "methods": ["Codex app-server skills/list over stdio"], "errors": []}
    try:
        receipt["skill"] = discovery()
        if not args.discover_only:
            login = subprocess.run(["codex", "login", "status"], cwd=ROOT, text=True,
                                   capture_output=True, timeout=10)
            if "Logged in using ChatGPT" not in login.stdout + login.stderr:
                raise ValueError("Existing Codex ChatGPT authentication is required for this rehearsal")
            receipt["methods"].append("codex -a never exec --ephemeral --ignore-user-config -s read-only --json")
            run = subprocess.run(
                ["codex", "-a", "never", "exec", "--ephemeral", "--ignore-user-config",
                 "-s", "read-only", "--json", PROMPT],
                cwd=ROOT, text=True, capture_output=True, timeout=110,
            )
            receipt["codex_exit"] = run.returncode
            events = [json.loads(line) for line in run.stdout.splitlines() if line.startswith("{")]
            receipt["fresh_thread_started"] = any(event["type"] == "thread.started" for event in events)
            completed = [event["item"] for event in events if event["type"] == "item.completed"]
            receipt["checkpoint_command_observed"] = any(
                item["type"] == "command_execution" and "lab.py resume" in item["command"]
                and item.get("exit_code") == 0 for item in completed
            )
            receipt["skill_read_observed"] = any(
                item["type"] == "command_execution" and "barros-spatial/SKILL.md" in item["command"]
                and item.get("exit_code") == 0 for item in completed
            )
            messages = [item["text"] for item in completed if item["type"] == "agent_message"]
            if run.returncode or not messages:
                receipt["event_types"] = [event["type"] for event in events]
                receipt["service_errors"] = [event.get("message", "")[:400] for event in events if event["type"] == "error"]
                raise ValueError("Fresh Codex turn did not complete")
            message = messages[-1].strip()
            if message.startswith("```") and message.endswith("```"):
                message = message.split("\n", 1)[1][:-3].strip()
            actual = json.loads(message)
            state = json.loads((ROOT / "12_BlackBox/state.json").read_text())
            expected = {key: state[key] for key in ("resume_check","laboratory_version","last_verified_execution","next_authorized_action")}
            expected.update(skill_file=str(SKILL.relative_to(ROOT)), active_order_id=state["active_work_orders"][0]["id"],
                            active_order_state=state["active_work_orders"][0]["state"])
            receipt["recovered"] = actual
            if actual != expected or not all(receipt[key] for key in
                              ("fresh_thread_started", "checkpoint_command_observed", "skill_read_observed")):
                raise ValueError("Fresh Codex recovery differs from the repository checkpoint or lacks command evidence")
        receipt["status"] = "passed"
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as error:
        receipt["errors"].append(str(error))
    args.receipt.write_text(json.dumps(receipt, indent=2) + "\n")
    print(receipt["status"], args.receipt)
    return 0 if receipt["status"] == "passed" else 1


if __name__ == "__main__":
    raise SystemExit(main())
