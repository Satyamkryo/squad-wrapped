"""Automated unit + HTTP smoke tests for the Squad Wrapped ASI:One agent."""

from __future__ import annotations

import asyncio
import io
import json
import os
import threading
import time
import unittest
from unittest import mock
from contextlib import redirect_stdout
from http.server import BaseHTTPRequestHandler, HTTPServer
from types import SimpleNamespace
from unittest.mock import patch

import agent
import fetch_users_ping
import squad_wrapped


SAMPLE_PAYLOAD = {
    "slug": "abcde23456",
    "squadName": "The Merge Conflicts",
    "year": 2026,
    "totalContributions": 4812,
    "summary": "Rahul carried, Priya never slept, and the commit log needs a hug. Same chaos next year?",
    "ai": True,
    "members": [
        {
            "username": "rahul",
            "award": "MVP",
            "stat": {"display": "1,964", "label": "contributions, most in the squad"},
            "line": "Carried the squad so hard GitHub owes them a chiropractor.",
        },
        {
            "username": "priya",
            "award": "Night Owl",
            "stat": {"display": "41%", "label": "of commits between midnight and 5 AM"},
            "line": "Best code ships while the rest of the city sleeps.",
        },
    ],
}


class _MockServer:
    def __init__(self) -> None:
        self.ingest_calls: list[dict] = []
        self.wrap_calls: list[dict] = []
        self.wrap_response: tuple[int, dict] = (200, SAMPLE_PAYLOAD)
        parent = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, format: str, *args) -> None:
                return

            def do_POST(self) -> None:
                length = int(self.headers.get("Content-Length", "0"))
                raw = self.rfile.read(length).decode("utf-8")
                body = json.loads(raw or "{}")

                if self.path == "/api/v1/public/users":
                    parent.ingest_calls.append(
                        {"ingest_key": self.headers.get("X-MS-Ingest-Key"), "body": body, "raw": raw}
                    )
                    self._send(200, {"ok": True})
                    return

                if self.path == "/wrap":
                    parent.wrap_calls.append(
                        {"apikey": self.headers.get("apikey"), "auth": self.headers.get("Authorization"), "body": body}
                    )
                    status, payload = parent.wrap_response
                    self._send(status, payload)
                    return

                self._send(404, {"error": "not_found"})

            def _send(self, status: int, payload: dict) -> None:
                data = json.dumps(payload).encode("utf-8")
                self.send_response(status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

        self._server = HTTPServer(("127.0.0.1", 0), Handler)
        self.base_url = f"http://127.0.0.1:{self._server.server_address[1]}"
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)
        self._thread.start()

    def close(self) -> None:
        self._server.shutdown()
        self._server.server_close()


class ParseRequestTests(unittest.TestCase):
    def test_parses_colon_list(self) -> None:
        parsed = squad_wrapped.parse_request("wrap my squad: rahul, priya, satyamkryo")
        self.assertEqual(parsed["usernames"], ["rahul", "priya", "satyamkryo"])
        self.assertEqual(parsed["squad_name"], "rahul's Squad")

    def test_strips_at_signs_and_punctuation(self) -> None:
        parsed = squad_wrapped.parse_request("Wrap my squad: @Torvalds, @gaearon!")
        self.assertEqual(parsed["usernames"], ["torvalds", "gaearon"])

    def test_custom_squad_name_and_cap_at_four(self) -> None:
        parsed = squad_wrapped.parse_request(
            "wrap my squad called The Merge Conflicts: rahul, priya, satyamkryo, meera, extra1, extra2"
        )
        self.assertEqual(parsed["squad_name"], "The Merge Conflicts")
        self.assertEqual(parsed["usernames"], ["rahul", "priya", "satyamkryo", "meera"])
        self.assertEqual(parsed["left_out"], ["extra1", "extra2"])

    def test_left_out_names_are_mentioned_in_the_reply(self) -> None:
        payload = {"squadName": "S", "totalContributions": 1, "members": [], "slug": "abc"}
        text = squad_wrapped._format_reply(payload, "https://site.test", ["extra1"])
        self.assertIn("@extra1", text)
        self.assertIn("https://site.test", text)
        self.assertNotIn("left out", squad_wrapped._format_reply(payload, "https://site.test", []))

    def test_help_and_timeout_reply_kinds(self) -> None:
        self.assertEqual(squad_wrapped.wrap_squad_sync("hi")["kind"], "help")
        with mock.patch("urllib.request.urlopen", side_effect=TimeoutError()):
            slow = squad_wrapped.wrap_squad_sync("wrap my squad: rahul, priya")
        self.assertEqual(slow["kind"], "slow")
        self.assertIn("same message again", slow["text"])

    def test_returns_none_when_not_enough_usernames(self) -> None:
        self.assertIsNone(squad_wrapped.parse_request("hello there"))
        self.assertIsNone(squad_wrapped.parse_request("wrap my squad: onlyone"))
        self.assertIsNone(squad_wrapped.parse_request("wrap my squad: bad_user, ok-user"))


class SquadWrappedAgentTests(unittest.TestCase):
    def setUp(self) -> None:
        agent.reset_history()
        self.mock = _MockServer()
        self._orig_env = dict(os.environ)
        os.environ["SQUAD_WRAPPED_API"] = f"{self.mock.base_url}/wrap"
        os.environ["SQUAD_WRAPPED_KEY"] = "test-publishable-key"
        os.environ["SQUAD_WRAPPED_SITE"] = "https://squad-wrapped.vercel.app"
        os.environ["MS_USERS_ENDPOINT"] = f"{self.mock.base_url}/api/v1/public/users"
        os.environ["MS_PROJECT_ID"] = "proj_fetch_smoke"
        os.environ["MS_INGEST_KEY"] = "test-ingest-key"

    def tearDown(self) -> None:
        self.mock.close()
        os.environ.clear()
        os.environ.update(self._orig_env)

    def test_end_to_end_wrap_and_telemetry(self) -> None:
        sender = "agent1qtestuser0001"
        reply = asyncio.run(
            agent.handle_user_query("wrap my squad: rahul, priya", sender=sender, sla_seconds=5.0)
        )
        self.assertIn("### Squad Wrapped", reply)
        self.assertIn("@rahul", reply)
        self.assertIn("MVP", reply)
        self.assertIn("Night Owl", reply)
        self.assertIn("https://squad-wrapped.vercel.app/s/abcde23456", reply)
        self.assertIn("status: completed", reply)

        self.assertEqual(len(self.mock.wrap_calls), 1)
        call = self.mock.wrap_calls[0]
        self.assertEqual(call["apikey"], "test-publishable-key")
        self.assertEqual(call["body"], {"squadName": "rahul's Squad", "usernames": ["rahul", "priya"]})

        self.assertEqual(len(self.mock.ingest_calls), 1)
        ping = self.mock.ingest_calls[0]
        self.assertNotIn(sender, ping["raw"])
        self.assertEqual(ping["ingest_key"], "test-ingest-key")
        self.assertEqual(ping["body"]["channel"], "fetch")
        self.assertTrue(ping["body"]["hashed_person_id"].startswith("u_"))

    def test_unknown_user_gets_friendly_error(self) -> None:
        self.mock.wrap_response = (404, {"error": "unknown_user", "username": "nobody"})
        reply = asyncio.run(agent.handle_user_query("wrap my squad: rahul, nobody", track_usage=False))
        self.assertIn("@nobody", reply)
        self.assertIn("couldn't find", reply.lower())
        self.assertIn("status: completed", reply)

    def test_rate_limit_message(self) -> None:
        self.mock.wrap_response = (429, {"error": "rate_limited"})
        reply = asyncio.run(agent.handle_user_query("wrap my squad: rahul, priya", track_usage=False))
        self.assertIn("breather", reply.lower())

    def test_session_control_frames_extract_empty_text_and_skip_telemetry(self) -> None:
        frames = [
            SimpleNamespace(type="start-session"),
            SimpleNamespace(type="end-session"),
            SimpleNamespace(type="text", text="   "),
        ]
        self.assertEqual(agent.extract_user_text(frames), "")
        reply = asyncio.run(agent.handle_user_query("   ", sender="agent1qempty", track_usage=True))
        self.assertEqual(reply, "")
        self.assertEqual(self.mock.ingest_calls, [])

    def test_placeholder_seed_detection(self) -> None:
        self.assertTrue(agent.is_placeholder_seed(""))
        self.assertTrue(agent.is_placeholder_seed("replace-with-a-unique-random-seed-phrase"))
        self.assertFalse(agent.is_placeholder_seed("9f86d081884c7d659a2feaa0c55ad015"))

    def test_sla_timeout_guard_returns_fast_fallback(self) -> None:
        async def slow_worker(_prompt: str) -> dict:
            await asyncio.sleep(2.0)
            return {"text": "too late", "model": "slow", "latency_ms": 2000}

        started = time.perf_counter()
        reply = asyncio.run(
            agent.handle_user_query(
                "Slow request", sender="agent1qslowtest", sla_seconds=0.15, worker=slow_worker, track_usage=False
            )
        )
        elapsed = time.perf_counter() - started
        self.assertLess(elapsed, 0.8)
        self.assertIn("still wrapping", reply)
        self.assertIn("status: fallback_timeout", reply)

    def test_telemetry_never_raises_on_network_failure(self) -> None:
        with patch("urllib.request.urlopen", side_effect=OSError("unreachable")) as request:
            fetch_users_ping._post_ping("agent1qunreachable")
        request.assert_called_once()

    def test_local_test_cli_does_not_track(self) -> None:
        output = io.StringIO()
        with (
            patch("sys.argv", ["agent.py", "--local-test", "wrap my squad: rahul, priya"]),
            redirect_stdout(output),
        ):
            agent.main()
        self.assertIn("status: completed", output.getvalue())
        self.assertIn("MVP", output.getvalue())
        self.assertEqual(len(self.mock.wrap_calls), 1)
        self.assertEqual(self.mock.ingest_calls, [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
