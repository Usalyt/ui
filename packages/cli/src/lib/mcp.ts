import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import { assertSafeWritableFile, isWithinRoot } from "./paths";
import { stripJsonCommentsAndTrailingCommas } from "./project";

export type McpClientId = "antigravity" | "claude" | "cursor" | "vscode" | "zed";

export interface McpClientSpec {
  id: McpClientId;
  label: string;
  relativePath: string;
  containerKey: "mcpServers" | "servers" | "context_servers";
  serverEntry: Record<string, unknown>;
}

const USALYT_NPX_ARGS = ["-y", "@usalyt/mcp-server"];

export const MCP_CLIENTS: Record<McpClientId, McpClientSpec> = {
  claude: {
    id: "claude",
    label: "Claude Code",
    relativePath: ".mcp.json",
    containerKey: "mcpServers",
    serverEntry: {
      command: "npx",
      args: [...USALYT_NPX_ARGS],
    },
  },
  cursor: {
    id: "cursor",
    label: "Cursor",
    relativePath: ".cursor/mcp.json",
    containerKey: "mcpServers",
    serverEntry: {
      command: "npx",
      args: [...USALYT_NPX_ARGS],
    },
  },
  vscode: {
    id: "vscode",
    label: "VS Code",
    relativePath: ".vscode/mcp.json",
    containerKey: "servers",
    serverEntry: {
      type: "stdio",
      command: "npx",
      args: [...USALYT_NPX_ARGS],
    },
  },
  zed: {
    id: "zed",
    label: "Zed",
    relativePath: ".zed/settings.json",
    containerKey: "context_servers",
    serverEntry: {
      command: {
        path: "npx",
        args: [...USALYT_NPX_ARGS],
      },
    },
  },
  antigravity: {
    id: "antigravity",
    label: "Antigravity",
    relativePath: "mcp_config.json",
    containerKey: "mcpServers",
    serverEntry: {
      command: "npx",
      args: [...USALYT_NPX_ARGS],
    },
  },
};

export const MCP_CLIENT_IDS = Object.keys(MCP_CLIENTS) as McpClientId[];

export function isValidMcpClient(value: string): value is McpClientId {
  return Object.hasOwn(MCP_CLIENTS, value);
}

export interface PlannedMcpWrite {
  client: McpClientSpec;
  destination: string;
  relativePath: string;
  existed: boolean;
  content: string;
}

const FORBIDDEN_MERGE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cloneSafeRecord(source: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(source)) {
    if (FORBIDDEN_MERGE_KEYS.has(key)) {
      continue;
    }
    clean[key] = value;
  }
  return clean;
}

/**
 * Plan writing or cleanly merging an MCP client configuration file for Usalyt.
 * Validates strict root/symlink containment before reading or writing.
 */
export function planMcpConfigWrite(root: string, clientId: McpClientId): PlannedMcpWrite {
  const client = MCP_CLIENTS[clientId];
  const destination = path.resolve(root, client.relativePath);
  assertSafeWritableFile(root, destination, `${client.label} MCP config`);

  let existingData: Record<string, unknown> = {};
  const existed = existsSync(destination);

  if (existed) {
    const raw = readFileSync(destination, "utf8");
    if (raw.trim() !== "") {
      let parsed: unknown;
      try {
        parsed = JSON.parse(stripJsonCommentsAndTrailingCommas(raw));
      } catch (error) {
        throw new Error(
          `Existing ${client.relativePath} is not valid JSON: ${(error as Error).message}`,
        );
      }
      if (!isRecord(parsed)) {
        throw new Error(`Existing ${client.relativePath} must contain a JSON object.`);
      }
      existingData = parsed;
    }
  }

  const existingContainer = Object.hasOwn(existingData, client.containerKey)
    ? existingData[client.containerKey]
    : undefined;
  if (existingContainer !== undefined && !isRecord(existingContainer)) {
    throw new Error(
      `Existing ${client.relativePath} has a non-object "${client.containerKey}" field and cannot be merged safely.`,
    );
  }

  const safeRoot = cloneSafeRecord(existingData);
  const safeContainer = existingContainer ? cloneSafeRecord(existingContainer) : {};

  const merged: Record<string, unknown> = {
    ...safeRoot,
    [client.containerKey]: {
      ...safeContainer,
      usalyt: client.serverEntry,
    },
  };

  return {
    client,
    destination,
    relativePath: client.relativePath,
    existed,
    content: `${JSON.stringify(merged, null, 2)}\n`,
  };
}

export interface DetectedMcpConfig {
  client: McpClientId;
  label: string;
  relativePath: string;
  hasUsalytServer: boolean;
  validJson: boolean;
}

/** Detect existing MCP client config files inside `root` for `usalyt doctor`. */
export function detectMcpConfigs(root: string): DetectedMcpConfig[] {
  const detected: DetectedMcpConfig[] = [];
  const realRoot = realpathSync(root);

  for (const client of Object.values(MCP_CLIENTS)) {
    const fullPath = path.resolve(root, client.relativePath);
    if (!existsSync(fullPath)) continue;

    let realFull: string;
    try {
      realFull = realpathSync(fullPath);
    } catch {
      continue;
    }
    if (!isWithinRoot(realRoot, realFull)) {
      continue;
    }
    try {
      if (!statSync(realFull).isFile()) {
        continue;
      }
    } catch {
      continue;
    }

    try {
      const raw = readFileSync(realFull, "utf8");
      const parsed = JSON.parse(stripJsonCommentsAndTrailingCommas(raw));
      if (!isRecord(parsed)) {
        detected.push({
          client: client.id,
          label: client.label,
          relativePath: client.relativePath,
          hasUsalytServer: false,
          validJson: false,
        });
        continue;
      }
      const container = Object.hasOwn(parsed, client.containerKey)
        ? parsed[client.containerKey]
        : undefined;
      const hasUsalytServer =
        isRecord(container) && Object.hasOwn(container, "usalyt") && isRecord(container.usalyt);
      detected.push({
        client: client.id,
        label: client.label,
        relativePath: client.relativePath,
        hasUsalytServer,
        validJson: true,
      });
    } catch {
      detected.push({
        client: client.id,
        label: client.label,
        relativePath: client.relativePath,
        hasUsalytServer: false,
        validJson: false,
      });
    }
  }
  return detected;
}
