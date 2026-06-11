import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { buildAttireRecommendation } from "@/lib/attire";
import { getWeatherForLocation } from "@/lib/weather";

// Stove state lives in the running Next.js app, so those tools proxy its API.
const appUrl = process.env.ATTIRE_SIGNAL_URL ?? "http://localhost:3000";

const server = new McpServer({
  name: "attire-signal",
  version: "0.1.0"
});

const locationInput = {
  location: z
    .string()
    .optional()
    .describe('Place name to geocode, e.g. "Arlington, Virginia". Omit when passing coordinates.'),
  latitude: z.number().optional().describe("Latitude. Use together with longitude instead of a location name."),
  longitude: z.number().optional().describe("Longitude. Use together with latitude instead of a location name.")
};

interface LocationArgs {
  location?: string;
  latitude?: number;
  longitude?: number;
}

async function fetchWeather(args: LocationArgs) {
  const coordinates =
    args.latitude !== undefined && args.longitude !== undefined
      ? { latitude: args.latitude, longitude: args.longitude }
      : undefined;

  if (!args.location?.trim() && !coordinates) {
    throw new Error("Provide either a location name or latitude and longitude.");
  }

  return getWeatherForLocation(args.location ?? "", coordinates);
}

function textResult(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

function errorResult(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error.";
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

server.registerTool(
  "get_weather",
  {
    title: "Get current weather",
    description:
      "Get live weather for a place: temperature, feels-like, humidity, wind, rain probability, and a 12-hour rain outlook. Call this when the user asks about current weather conditions.",
    inputSchema: locationInput
  },
  async (args) => {
    try {
      return textResult(await fetchWeather(args));
    } catch (error) {
      return errorResult(error);
    }
  }
);

server.registerTool(
  "get_outfit_recommendation",
  {
    title: "Get outfit recommendation",
    description:
      "Recommend what to wear based on live weather at a place: clothing layers, accessories (umbrella, windbreaker), and weather cautions. Call this when the user asks what to wear or whether they need an umbrella or jacket.",
    inputSchema: locationInput
  },
  async (args) => {
    try {
      const weather = await fetchWeather(args);
      const recommendation = buildAttireRecommendation(weather);
      return textResult({ weather, recommendation });
    } catch (error) {
      return errorResult(error);
    }
  }
);

server.registerTool(
  "get_stove_status",
  {
    title: "Check the stove",
    description:
      "Check whether the stove is on, off, or unknown, with a reminder message. Reads live state from the Attire Signal app. Call this when the user is leaving home or asks about the stove."
  },
  async () => {
    try {
      const response = await fetch(`${appUrl}/api/stove-status`);

      if (!response.ok) {
        throw new Error(`The app at ${appUrl} responded with status ${response.status}.`);
      }

      return textResult(await response.json());
    } catch (error) {
      return errorResult(
        new Error(
          `Could not reach the Attire Signal app at ${appUrl} — is "npm run dev" running? (${error instanceof Error ? error.message : error})`
        )
      );
    }
  }
);

server.registerTool(
  "report_stove_state",
  {
    title: "Report stove state",
    description:
      "Report the stove as on or off (acts as the stove sensor). The app treats readings older than 15 minutes as unknown. Call this when the user says they turned the stove on or off, or to reset to unknown.",
    inputSchema: {
      state: z.enum(["on", "off", "unknown"]).describe("The observed stove state.")
    }
  },
  async ({ state }) => {
    try {
      const response = await fetch(`${appUrl}/api/stove-status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state })
      });

      if (!response.ok) {
        throw new Error(`The app at ${appUrl} responded with status ${response.status}.`);
      }

      return textResult(await response.json());
    } catch (error) {
      return errorResult(
        new Error(
          `Could not reach the Attire Signal app at ${appUrl} — is "npm run dev" running? (${error instanceof Error ? error.message : error})`
        )
      );
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`Attire Signal MCP server running on stdio (app: ${appUrl})`);
}

main().catch((error) => {
  console.error("Failed to start MCP server:", error);
  process.exit(1);
});
