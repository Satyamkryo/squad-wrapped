# Squad Wrapped — ASI:One agent

Thin Python wrapper built from the official [`nerdconf/shipmas-starter/fetch-agent`](https://github.com/nerdconf/shipmas-starter/tree/main/fetch-agent).
It parses GitHub usernames from a chat message, calls the same public `POST /wrap` edge function the website uses, and replies with a structured awards card plus a story link.

Example prompt: `wrap my squad: rahul, priya, satyamkryo`

Reply: squad name + total, one line per person (award · stat + AI line), squad summary, and `https://squad-wrapped.vercel.app/s/<slug>`.

## What the starter gives us (unchanged)

- Immediate `ChatAcknowledgement`, then the result
- Hard 15 s `asyncio.wait_for` SLA guard with a friendly fallback
- Bounded per-sender multi-turn memory
- Telemetry via `fetch_users_ping.py` (HMAC-SHA256 hashed ids, channel `fetch`) on real text turns only

## What we added

- `squad_wrapped.py` — request parsing (`parse_request`), the `/wrap` call (`wrap_squad_sync`), friendly error messages and the reply formatter
- `agent.py` — `run_specialist_task` now calls `wrap_squad_sync`; titles/fallbacks tailored to Squad Wrapped
- Agent mode caps the squad at **4 usernames** (the website allows 8) to stay inside the time limit

## Run locally (test without uAgents)

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # then edit .env (AGENT_SEED, MS_PROJECT_ID, MS_INGEST_KEY)
python3 agent.py --local-test "wrap my squad: torvalds, gaearon, sindresorhus"
```

## Register on Agentverse

```bash
python3 -c "import secrets; print(secrets.token_hex(24))"   # -> AGENT_SEED in .env (keep private, never change)
python3 register_stub.py      # prints agent1q... address + profile URL
python3 agent.py              # open the printed Agent Inspector URL -> Connect -> Mailbox -> enable Chat Protocol
```

Paste the Agentverse profile URL (`https://agentverse.ai/agents/details/<address>/profile`) into `app.merryshipmas.com/ms/build` → **Connect your app**, then copy `MS_PROJECT_ID` and `MS_INGEST_KEY` into `.env` and restart the service.

## Run 24/7 on the OCI VM (systemd)

```bash
sudo cp squad-wrapped-agent.service /etc/systemd/system/squad-wrapped-agent.service
# edit WorkingDirectory / ExecStart / User paths inside the unit if your checkout is elsewhere
sudo systemctl daemon-reload
sudo systemctl enable --now squad-wrapped-agent
sudo systemctl status squad-wrapped-agent
journalctl -u squad-wrapped-agent -f
```

## Smoke test

```bash
python3 -m py_compile agent.py squad_wrapped.py fetch_users_ping.py llm_client.py register_stub.py
python3 test_smoke.py
```
