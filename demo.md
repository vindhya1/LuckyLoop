# Attire Signal — MCP Demo Guide

This guide walks through demoing the Attire Signal MCP server to your team. It covers what MCP is, what this server does, how to set it up, and a script of prompts to run live.

---

## What is MCP?

MCP (Model Context Protocol) is how AI models like Claude call outside functions. Think of it like HTTP for AI: just as a browser uses HTTP to talk to a web server, an AI client uses MCP to discover and call tools.

Three roles:

- **Host/client** — the AI app (Claude Code, Claude Desktop, etc.)
- **Server** — a small program that declares "here are tools you can call" and runs them on request. That's `mcp/server.ts` in this repo.
- **Protocol** — JSON-RPC over stdin/stdout. The client asks `tools/list` ("what can you do?") and `tools/call` ("do this now").

The key thing to convey: **the model decides on its own when to call a tool**, based on the natural-language description attached to each tool. You don't route requests manually.

---

## What this server exposes

Four tools, two categories:

### Weather & outfit (call external APIs directly)

| Tool | When Claude calls it |
|---|---|
| `get_weather` | User asks about current conditions, temperature, rain |
| `get_outfit_recommendation` | User asks what to wear, whether to bring an umbrella or jacket |

Both accept a place name (`"Arlington, Virginia"`) or raw coordinates (`latitude`, `longitude`).

### Stove (proxies the running Next.js app)

| Tool | When Claude calls it |
|---|---|
| `get_stove_status` | User is leaving home, asks "did I leave the stove on?" |
| `report_stove_state` | User says "I just turned the stove off" |

These tools talk to `http://localhost:3000/api/stove-status`. State older than 15 minutes automatically falls back to "unknown — please check." The web app, a hardware sensor, and Claude all share the same single source of truth.

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Start the Next.js app (required for stove tools)

```bash
npm run dev
```

Leave this running in a terminal. The weather and outfit tools work without it; the stove tools do not.

### 3. Open Claude Code in this folder

```bash
claude
```

The `.mcp.json` at the project root registers the `attire-signal` server automatically — no manual config needed. Claude Code will prompt you to approve it the first time.

Verify the server connected:

```
/mcp
```

You should see `attire-signal` listed as connected.

---

## Demo script

Run these prompts in order. Each one shows a different tool firing.

### 1. Weather lookup

```
What's the weather like in San Francisco right now?
```

Claude calls `get_weather` and returns temperature, feels-like, humidity, wind, rain probability, and a 12-hour rain outlook.

### 2. Outfit recommendation

```
What should I wear today in Chicago?
```

Claude calls `get_outfit_recommendation`. It runs the same attire engine the web app uses and returns clothing layers and accessories (e.g. light jacket, umbrella, windbreaker).

### 3. Stove check (cold state)

```
I'm about to leave home. Did I leave the stove on?
```

Claude calls `get_stove_status`. Since no sensor reading has been posted, it returns "unknown — please check."

### 4. Report stove state (simulating a sensor)

```
I just turned the stove off.
```

Claude calls `report_stove_state` with `state: "off"` and posts it to the app.

### 5. Stove check (after reporting)

```
Okay, is the stove definitely off now?
```

Claude calls `get_stove_status` again. This time it returns "off" with a timestamp.

### 6. Combined prompt (shows multi-tool reasoning)

```
I'm leaving my apartment in Arlington, Virginia. Should I bring a jacket or umbrella, and is my stove off?
```

Claude calls `get_outfit_recommendation` and `get_stove_status` in a single turn and synthesizes the answer.

---

## Inspect tools interactively (without Claude)

The MCP Inspector is a browser UI that lets you browse tool schemas and call them by hand — useful for showing what the server declares before Claude gets involved:

```bash
npx @modelcontextprotocol/inspector npx tsx mcp/server.ts
```

Open the URL it prints. You'll see all four tools, their input schemas, and can invoke them directly.

---

## Run the test suite

The integration test spawns the real MCP server, performs the full handshake, and verifies tool list and error handling — good to show that the server is tested end-to-end:

```bash
npm test
```

---

## How it's wired up (for the technical audience)

The server (`mcp/server.ts`) is an **adapter, not a rewrite**. It imports the exact same `getWeatherForLocation` and `buildAttireRecommendation` functions the web page uses and wraps each in a tool declaration:

```
Browser (humans) ──▶  Next.js app (app/)  ──▶  lib/weather.ts
                                                lib/attire.ts
Claude (AI) ───────▶  MCP server (mcp/)         lib/stove.ts
```

Registration lives in two files:

- **`.mcp.json`** — tells Claude Code how to launch the server (`npx tsx mcp/server.ts`) and what env vars to pass (`ATTIRE_SIGNAL_URL`).
- **`.claude/settings.local.json`** — enables the server for this project (`enabledMcpjsonServers: ["attire-signal"]`).

Teammates who clone the repo get the MCP server for free — no extra setup beyond `npm install`.

---

## Talking points

- **Zero client config** — `.mcp.json` ships with the repo. Clone and go.
- **Same logic, two interfaces** — the web app and MCP server share `lib/`. No duplication.
- **Natural-language routing** — you don't tell Claude which tool to call. The description on each tool (`"Call this when the user is leaving home…"`) is what drives selection.
- **Stove state is shared** — Claude, the web UI, and a real sensor all read and write the same `/api/stove-status` endpoint. One source of truth.
- **Staleness handling** — readings older than 15 minutes expire to "unknown." Simulate this by waiting or by posting `{ state: "unknown" }` via `report_stove_state`.
