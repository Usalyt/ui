import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { defineCommand } from "citty";
import {
  isValidMcpClient,
  MCP_CLIENT_IDS,
  MCP_CLIENTS,
  planMcpConfigWrite,
  type McpClientId,
} from "../lib/mcp";
import { printError } from "../lib/output";
import { resolveCwd, UnsafePathError } from "../lib/paths";

async function promptForMcpClient(): Promise<McpClientId> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log("Select an MCP client to configure:");
    MCP_CLIENT_IDS.forEach((id, index) => {
      const spec = MCP_CLIENTS[id];
      console.log(`  ${index + 1}. ${spec.id.padEnd(12)} (${spec.relativePath})`);
    });
    const answer = await rl.question("Client name or number [claude]: ");
    const trimmed = answer.trim().toLowerCase();
    if (!trimmed) {
      return "claude";
    }
    const numeric = Number.parseInt(trimmed, 10);
    if (Number.isInteger(numeric) && numeric >= 1 && numeric <= MCP_CLIENT_IDS.length) {
      return MCP_CLIENT_IDS[numeric - 1]!;
    }
    if (isValidMcpClient(trimmed)) {
      return trimmed;
    }
    throw new Error(
      `Invalid MCP client "${answer.trim()}". Choose one of: ${MCP_CLIENT_IDS.join(", ")}.`,
    );
  } finally {
    rl.close();
  }
}

const mcpInitCommand = defineCommand({
  meta: {
    name: "init",
    description: "Write or merge an MCP client configuration for @usalyt/mcp-server",
  },
  args: {
    client: {
      type: "string",
      description: `Target MCP client (${MCP_CLIENT_IDS.join(", ")}; defaults to claude)`,
    },
    yes: {
      type: "boolean",
      description: "Accept default client (claude) without prompting",
      alias: "y",
    },
    "dry-run": {
      type: "boolean",
      description: "Preview the planned MCP configuration without writing to disk",
    },
    cwd: {
      type: "string",
      description: "Target project directory (defaults to current working directory)",
    },
  },
  async run({ args }) {
    let root: string;
    try {
      root = resolveCwd(args.cwd);
    } catch (error) {
      printError((error as Error).message);
      return;
    }

    let clientId: McpClientId;
    if (args.client) {
      const normalized = args.client.trim().toLowerCase();
      if (!isValidMcpClient(normalized)) {
        printError(
          `Invalid --client "${args.client}". Choose one of: ${MCP_CLIENT_IDS.join(", ")}.`,
        );
        return;
      }
      clientId = normalized;
    } else if (!args.yes && process.stdin.isTTY && process.stdout.isTTY) {
      try {
        clientId = await promptForMcpClient();
      } catch (error) {
        printError((error as Error).message);
        return;
      }
    } else {
      clientId = "claude";
    }

    let plan;
    try {
      plan = planMcpConfigWrite(root, clientId);
    } catch (error) {
      if (error instanceof UnsafePathError) {
        printError(error.message);
      } else {
        printError((error as Error).message);
      }
      return;
    }

    if (args["dry-run"]) {
      const action = plan.existed ? "merge into" : "create";
      console.log(`Dry run — would ${action} ${plan.relativePath} (${plan.client.label}):`);
      process.stdout.write(plan.content);
      return;
    }

    try {
      mkdirSync(path.dirname(plan.destination), { recursive: true });
      writeFileSync(plan.destination, plan.content, "utf8");
    } catch (error) {
      printError(`could not write ${plan.relativePath}: ${(error as Error).message}`);
      return;
    }

    const verb = plan.existed ? "Updated" : "Created";
    console.log(`${verb} ${plan.client.label} MCP config at ${plan.relativePath}`);
    console.log(`  server: usalyt -> npx -y @usalyt/mcp-server`);
  },
});

export const mcpCommand = defineCommand({
  meta: {
    name: "mcp",
    description: "Configure AI editors and agents to use @usalyt/mcp-server",
  },
  subCommands: {
    init: mcpInitCommand,
  },
});
