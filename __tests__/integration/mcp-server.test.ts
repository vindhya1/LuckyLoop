import { spawn } from "child_process";
import path from "path";

interface JsonRpcMessage {
  jsonrpc: "2.0";
  id?: number;
  method?: string;
  params?: unknown;
  result?: {
    tools?: { name: string; description?: string }[];
    content?: { type: string; text: string }[];
    isError?: boolean;
  };
}

const requests: object[] = [
  {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "jest", version: "0.0.1" }
    }
  },
  { jsonrpc: "2.0", method: "notifications/initialized" },
  { jsonrpc: "2.0", id: 2, method: "tools/list" },
  {
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "get_weather", arguments: {} }
  }
];

function runMcpServer(messages: object[]): Promise<Map<number, JsonRpcMessage>> {
  return new Promise((resolve, reject) => {
    const tsxBin = path.join(process.cwd(), "node_modules", ".bin", "tsx");
    const child = spawn(tsxBin, ["mcp/server.ts"], { cwd: process.cwd() });

    const responses = new Map<number, JsonRpcMessage>();
    const pendingIds = new Set(
      messages.flatMap((message) => ("id" in message ? [(message as { id: number }).id] : []))
    );
    let buffer = "";

    const finish = (error?: Error) => {
      child.kill();
      if (error) {
        reject(error);
      } else {
        resolve(responses);
      }
    };

    child.stdout.on("data", (chunk: Buffer) => {
      buffer += chunk.toString();

      let newlineIndex = buffer.indexOf("\n");
      while (newlineIndex >= 0) {
        const line = buffer.slice(0, newlineIndex).trim();
        buffer = buffer.slice(newlineIndex + 1);
        newlineIndex = buffer.indexOf("\n");

        if (!line) {
          continue;
        }

        const message = JSON.parse(line) as JsonRpcMessage;

        if (message.id !== undefined) {
          responses.set(message.id, message);
          pendingIds.delete(message.id);

          if (pendingIds.size === 0) {
            finish();
          }
        }
      }
    });

    child.on("error", (error) => finish(error));
    child.on("exit", (code) => {
      if (pendingIds.size > 0) {
        finish(new Error(`MCP server exited with code ${code} before responding.`));
      }
    });

    child.stdin.write(messages.map((message) => JSON.stringify(message)).join("\n") + "\n");
  });
}

describe("MCP server", () => {
  let responses: Map<number, JsonRpcMessage>;

  beforeAll(async () => {
    responses = await runMcpServer(requests);
  }, 30000);

  it("completes the initialize handshake", () => {
    const result = responses.get(1)?.result as { serverInfo?: { name: string } } | undefined;

    expect(result?.serverInfo?.name).toBe("attire-signal");
  });

  it("exposes the four attire and stove tools", () => {
    const tools = responses.get(2)?.result?.tools ?? [];
    const names = tools.map((tool) => tool.name);

    expect(names).toEqual([
      "get_weather",
      "get_outfit_recommendation",
      "get_stove_status",
      "report_stove_state"
    ]);
    expect(tools.every((tool) => tool.description && tool.description.length > 0)).toBe(true);
  });

  it("returns a tool error when neither location nor coordinates are given", () => {
    const result = responses.get(3)?.result;

    expect(result?.isError).toBe(true);
    expect(result?.content?.[0]?.text).toBe("Provide either a location name or latitude and longitude.");
  });
});
