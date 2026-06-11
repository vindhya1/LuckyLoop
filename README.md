# Attire Signal

Attire Signal is a weather-aware outfit recommendation app. You check in with your camera before leaving home, the app detects your location, fetches live weather, and tells you what to wear — layers, accessories, rain gear — in the app and as a free browser push notification. It also reminds you to check the stove on your way out.

The project has **two doorways into the same logic**:

```
                        ┌──────────────────────────┐
  Browser (humans) ───▶ │  Next.js app  (app/)     │
                        │                          │      lib/weather.ts
                        │  shared logic  (lib/)    │ ───▶ lib/attire.ts
                        │                          │      lib/stove.ts
  Claude (AI models) ─▶ │  MCP server  (mcp/)      │
                        └──────────────────────────┘
```

- **The web app** — a camera check-in page where a person taps Capture and gets the recommendation.
- **The MCP server** — an adapter that exposes the same functions as tools an AI model (Claude Code, Claude Desktop, or any MCP client) can call directly. See [What is the MCP server?](#what-is-the-mcp-server) below.

## Features

- **Camera check-in** — start the camera, capture a photo, get a recommendation. (The photo stays in your browser; the recommendation is weather-driven.)
- **Live weather** — current temperature, feels-like, humidity, wind, and rain probability from [Open-Meteo](https://open-meteo.com/), based on your exact coordinates.
- **12-hour rain outlook** — if rain is expected later in the day, the umbrella is recommended now, with the expected time ("Rain likely around 3 PM").
- **Outfit engine** — rule-based layers and accessories with emoji visuals (👕 🩳 ☂️ 🥾 🦺), shown as chips in the app and included in the notification text.
- **Browser notifications** — free push notifications via Firebase Cloud Messaging (no paid SMS). Permission survives page reloads.
- **Stove reminder** — every capture includes a "check the stove" notice. A webhook (`POST /api/stove-status`) lets a future sensor (e.g. a Home Assistant automation) report the real on/off state; readings older than 15 minutes fall back to "please check."

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your Firebase config (see below)
npm run dev                  # http://localhost:3000
```

The weather and outfit features work with no configuration. Browser notifications need a Firebase project:

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_FIREBASE_*` | Web app config from the Firebase console (API key, project ID, sender ID, app ID, VAPID key) |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` | Service account identity for sending pushes server-side |
| `FIREBASE_PRIVATE_KEY` or `FIREBASE_SERVICE_ACCOUNT_JSON` | Service account credential (either the raw key or the whole JSON) |

## Routes

| Route | Purpose |
|---|---|
| `/` | Camera check-in and recommendation |
| `/welcome` | Landing page describing the app |
| `POST /api/recommend` | Coordinates in → weather, recommendation, stove status, and notification result out |
| `GET/POST /api/stove-status` | Stove sensor webhook — report `{"state": "on" \| "off" \| "unknown"}` or read the current status |

## What is the MCP server?

**MCP (Model Context Protocol)** is a standard way for AI models to discover and call outside functions — the way HTTP is a standard way for browsers to talk to websites. There are three roles:

- **Client/host** — the AI app (Claude Code, Claude Desktop, …).
- **Server** — a small program that announces "here are tools you can call" and executes them on request. That's `mcp/server.ts` in this repo.
- **The protocol** — JSON-RPC messages over stdin/stdout: the client asks `tools/list` ("what can you do?") and `tools/call` ("do this").

`mcp/server.ts` is an **adapter, not a rewrite**. It imports the exact same `getWeatherForLocation` and `buildAttireRecommendation` functions the web page uses and wraps each in a tool declaration — a name, a description ("Call this when the user asks what to wear…"), and a typed input schema. The description is what lets Claude decide *on its own* when a tool is relevant.

### The tools

| Tool | What it does |
|---|---|
| `get_weather` | Live conditions for a place name or coordinates, including the rain outlook |
| `get_outfit_recommendation` | The full attire engine: layers, accessories, cautions |
| `get_stove_status` | Reads stove state from the running app (one source of truth) |
| `report_stove_state` | Acts as the stove sensor: report on/off/unknown |

The two stove tools proxy the running Next.js app's `/api/stove-status` endpoint rather than keeping their own copy of the state — so the web app, a hardware sensor, and Claude all see the same stove. They need `npm run dev` running (configure the URL with `ATTIRE_SIGNAL_URL`).

### Using it

- **Claude Code** — the project's `.mcp.json` registers the server automatically. Open a session in this folder, approve the "attire-signal" server, then ask: *"What should I wear today?"* or *"Is my stove off?"* Check connection status with `/mcp`.
- **Claude Desktop** — add `npx tsx mcp/server.ts` (with this folder as the working directory) to its MCP settings.
- **Standalone** — `npm run mcp`.

### Testing it

```bash
# Interactive UI — inspect schemas and run tools by hand
npx @modelcontextprotocol/inspector npx tsx mcp/server.ts

# Automated — part of the normal test suite
npm test
```

The integration test (`__tests__/integration/mcp-server.test.ts`) spawns the real server, performs the MCP handshake, and asserts the tool list and error handling.

## Development

```bash
npm run dev      # start the app
npm test         # full test suite (unit + integration, including the MCP server)
npm run lint     # ESLint
npx tsc --noEmit # type-check
```

## Project layout

```
app/                  Next.js pages and API routes
  api/recommend/      Weather → outfit → notification pipeline
  api/stove-status/   Stove sensor webhook
components/ui/        Shared UI components
lib/
  weather.ts          Open-Meteo geocoding, current weather, rain outlook
  attire.ts           Outfit rules and emoji mapping
  stove.ts            Stove state with staleness handling
  fcm.ts              Firebase Cloud Messaging (server-side send)
  firebase-web.ts     FCM registration in the browser
mcp/server.ts         MCP server exposing the above as AI-callable tools
public/firebase-messaging-sw.js   Service worker that displays notifications
__tests__/            Jest unit and integration tests
```

> **Note:** the stove reminder is a convenience, not a safety device. Don't rely on it for fire prevention.
