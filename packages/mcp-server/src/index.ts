#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  GetPromptRequestSchema,
  ListPromptsRequestSchema,
  ListResourcesRequestSchema,
  ListResourceTemplatesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
  type CallToolResult,
} from "@modelcontextprotocol/sdk/types.js";

import packageJson from "../package.json" with { type: "json" };
import { handleGetPrompt, PROMPTS } from "./prompts.js";
import {
  loadRegistry,
  RegistryLoadError,
  type CompactRegistryItem,
  type Registry,
  type RegistryFile,
  type RegistryItem,
} from "./registry.js";
import { handleReadResource, RESOURCE_TEMPLATES, STATIC_RESOURCES } from "./resources.js";
import { handleCallTool, TOOLS } from "./tools.js";

export {
  loadRegistry,
  RegistryLoadError,
  type CompactRegistryItem,
  type Registry,
  type RegistryFile,
  type RegistryItem,
};

const SERVER_NAME = "usalyt";
const SERVER_VERSION = packageJson.version;

export function createMcpServer(registry: Registry = loadRegistry()) {
  const server = new Server(
    {
      name: SERVER_NAME,
      version: SERVER_VERSION,
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
    },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS,
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request): Promise<CallToolResult> => {
    return handleCallTool(
      request.params.name,
      request.params.arguments as Record<string, unknown> | undefined,
      registry,
    );
  });

  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: STATIC_RESOURCES,
  }));

  server.setRequestHandler(ListResourceTemplatesRequestSchema, async () => ({
    resourceTemplates: RESOURCE_TEMPLATES,
  }));

  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    return handleReadResource(request.params.uri, registry);
  });

  server.setRequestHandler(ListPromptsRequestSchema, async () => ({
    prompts: PROMPTS,
  }));

  server.setRequestHandler(GetPromptRequestSchema, async (request) => {
    return handleGetPrompt(request.params.name, request.params.arguments);
  });

  return server;
}

export async function startServer(): Promise<void> {
  const registry = loadRegistry();
  const server = createMcpServer(registry);
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

function isExecutableEntryPoint(): boolean {
  const entry = process.argv[1];
  if (!entry) {
    return false;
  }
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isExecutableEntryPoint()) {
  startServer().catch((error: unknown) => {
    const reason = error instanceof Error ? error.message : String(error);
    process.stderr.write(`usalyt-mcp: ${reason}\n`, () => {
      process.exit(1);
    });
  });
}
