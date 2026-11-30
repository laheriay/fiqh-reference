// Fiqh Reference – South Africa: shared read-only remote MCP server.
// Transport: MCP Streamable HTTP, stateless, JSON responses (no sessions, no SSE).
// Serves both Claude and ChatGPT from one endpoint: POST /mcp

import { TOOLS, callTool } from "./tools.js";

export const VERSION = "0.4.0";
export const SERVER_INFO = { name: "fiqh-reference-sa", title: "Fiqh Reference – South Africa", version: VERSION };
const SUPPORTED_PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26"];


const INSTRUCTIONS =
  "Read-only access to four Arabic Sunni fiqh encyclopaedias (Hanafi, Maliki, Shafi‘i, Hanbali) and their linked original book pages. " +
  "Typical flow: search_fiqh or compare_madhhabs with short Arabic terms, then retrieve_arabic_passage, then verify_quotation for any excerpt to be cited. " +
  "Results are source material for educational research, not fatwas. " +
  "Answer format: complete search, read and verify before answering, then answer first — a short 'Summary' (2–3 plain sentences: where the schools agree, differ, and the key condition), " +
  "then one plain line per madhhab marked verified or unverified, then offer the sources (original Arabic, translation, book and page references). " +
  "Give the sources straight away if the user asks for references. Never go beyond what the verified quotations say.";

const rpcError = (id, code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
export { rpcError };

export async function handleRpc(msg, { net, disabled = false }) {
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return rpcError(msg?.id, -32600, "Invalid JSON-RPC request");
  const isNotification = msg.id === undefined;
  if (isNotification) return null;                  // notifications/initialized, cancelled, etc.
  const { id, method, params = {} } = msg;
  switch (method) {
    case "initialize": {
      const requested = params.protocolVersion;
      return {
        jsonrpc: "2.0", id,
        result: {
          protocolVersion: SUPPORTED_PROTOCOLS.includes(requested) ? requested : SUPPORTED_PROTOCOLS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions: INSTRUCTIONS,
        },
      };
    }
    case "ping":
      return { jsonrpc: "2.0", id, result: {} };
    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    case "tools/call": {
      if (!params || typeof params.name !== "string") return rpcError(id, -32602, "tools/call requires a tool name");
      if (!TOOLS.some((t) => t.name === params.name)) return rpcError(id, -32602, `Unknown tool: ${params.name}`);
      if (disabled) return toolResult(id, { error: "service_paused", message: "Fiqh Reference is temporarily paused for maintenance. Please try again later." }, true);
      const started = Date.now();
      try {
        const out = await callTool(params.name, params.arguments, net);
        out.retrieval_ms = Date.now() - started;
        out.server_version = VERSION;
        return toolResult(id, out, false);
      } catch (err) {
        const code = err.code || "internal_error";
        const message = code === "internal_error" ? "Unexpected server error while reading sources; the request was not completed" : err.message;
        return toolResult(id, { error: code, message, retrieval_ms: Date.now() - started }, true);
      }
    }
    default:
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}

function toolResult(id, obj, isError) {
  return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(obj) }], structuredContent: obj, isError } };
}

