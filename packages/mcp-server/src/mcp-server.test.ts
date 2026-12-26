import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { beforeAll, describe, expect, it } from "vitest";
import { mergeDependencyMetadata } from "./registry.js";

const PACKAGE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_VERSION = (
  JSON.parse(readFileSync(resolve(PACKAGE_ROOT, "package.json"), "utf8")) as { version: string }
).version;
const DIST_ENTRY = resolve(PACKAGE_ROOT, "dist/index.mjs");
// Scratch state under .tmp is intentionally left in place for inspection.
const SCRATCH_ROOT = resolve(PACKAGE_ROOT, ".tmp/mcp-tests");

const require = createRequire(import.meta.url);
const REGISTRY_PATH = require.resolve("@usalyt/registry/registry.json");
const PACKAGED_REGISTRY = JSON.parse(readFileSync(REGISTRY_PATH, "utf8")) as {
  items: Array<{
    name: string;
    type: string;
    dependencies?: string[];
    registryDependencies?: string[];
    files: Array<{ path: string; type: string; content: string }>;
  }>;
};

const EXPECTED_TOOL_NAMES = [
  "audit_contrast",
  "generate_theme_css",
  "get_component",
  "get_component_code",
  "get_components_batch",
  "get_design_tokens",
  "inspect_project",
  "list_components",
  "list_theme_presets",
  "search_components",
];

interface TextContent {
  type: "text";
  text: string;
}

function firstText(content: unknown): string {
  const blocks = content as TextContent[];
  const textBlock = blocks.find((block) => block.type === "text");
  if (!textBlock) {
    throw new Error("Tool result has no text content block");
  }
  return textBlock.text;
}

async function withClient(run: (client: Client) => Promise<void>): Promise<void> {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [DIST_ENTRY],
    cwd: PACKAGE_ROOT,
    stderr: "pipe",
  });
  const client = new Client({ name: "mcp-server-protocol-test", version: "0.0.1" });
  await client.connect(transport);
  try {
    await run(client);
  } finally {
    await client.close();
  }
}

/**
 * Runs a minimal newline-delimited JSON-RPC session and returns every stdout line.
 * Used to prove stdout carries protocol frames only.
 */
function runRawSession(): Promise<string[]> {
  return new Promise((resolveLines, reject) => {
    const child: ChildProcessWithoutNullStreams = spawn(process.execPath, [DIST_ENTRY], {
      cwd: PACKAGE_ROOT,
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    const timeout = setTimeout(() => {
      child.kill("SIGTERM");
      reject(new Error(`Raw MCP session timed out. stdout so far: ${stdout}`));
    }, 10_000);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf8");
      if (/"id":2[^\n]*\n/.test(stdout)) {
        clearTimeout(timeout);
        child.kill("SIGTERM");
        resolveLines(stdout.split("\n").filter((line) => line.trim() !== ""));
      }
    });
    child.on("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });

    child.stdin.write(
      `${JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "raw-harness", version: "0.0.1" },
        },
      })}\n`,
    );
    child.stdin.write(
      `${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`,
    );
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" })}\n`);
  });
}

interface BrokenInstallationRun {
  code: number | null;
  stdout: string;
  stderr: string;
}

type BrokenInstallation = "missing" | "invalid";

/**
 * Copies the executable into a scratch directory whose nearest @usalyt/registry
 * shadow package either omits the registry export or ships malformed JSON. This
 * reproduces an incomplete or corrupted installation without touching the
 * workspace package.
 */
function prepareBrokenInstallation(kind: BrokenInstallation): string {
  const root = resolve(SCRATCH_ROOT, `${kind}-registry`);
  const fakePackageDir = resolve(root, "node_modules/@usalyt/registry");
  mkdirSync(fakePackageDir, { recursive: true });

  const exportedPackageJson: Record<string, unknown> = {
    name: "@usalyt/registry",
    version: "0.0.1",
    type: "module",
    exports: { "./package.json": "./package.json" },
  };
  if (kind === "invalid") {
    exportedPackageJson.exports = {
      "./registry.json": "./registry.json",
      "./package.json": "./package.json",
    };
    writeFileSync(resolve(fakePackageDir, "registry.json"), "{ this is not valid json\n");
  }
  writeFileSync(
    resolve(fakePackageDir, "package.json"),
    `${JSON.stringify(exportedPackageJson, null, 2)}\n`,
  );
  copyFileSync(DIST_ENTRY, resolve(root, "index.mjs"));
  return root;
}

function runBrokenInstallation(kind: BrokenInstallation): Promise<BrokenInstallationRun> {
  const root = prepareBrokenInstallation(kind);

  return new Promise((resolveRun, reject) => {
    const child = spawn(process.execPath, [resolve(root, "index.mjs")], {
      cwd: root,
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => (stdout += chunk.toString("utf8")));
    child.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString("utf8")));
    child.on("error", reject);
    child.on("close", (code) => resolveRun({ code, stdout, stderr }));
    child.stdin.end();
  });
}

function prepareProjectFixture(
  name: string,
  files: Record<string, string>,
  symlinks?: Array<{ linkPath: string; targetPath: string }>,
): string {
  const root = resolve(SCRATCH_ROOT, "projects", name);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });

  for (const [relativePath, content] of Object.entries(files)) {
    const fullPath = resolve(root, relativePath);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, content, "utf8");
  }

  if (symlinks) {
    for (const entry of symlinks) {
      const fullLink = resolve(root, entry.linkPath);
      mkdirSync(dirname(fullLink), { recursive: true });
      symlinkSync(entry.targetPath, fullLink);
    }
  }

  return root;
}

describe("MCP stdio server", () => {
  beforeAll(() => {
    mkdirSync(SCRATCH_ROOT, { recursive: true });
  });

  it("initializes the protocol and advertises Usalyt identity, version, and capabilities", async () => {
    await withClient(async (client) => {
      expect(client.getServerVersion()).toMatchObject({ name: "usalyt", version: PACKAGE_VERSION });
      expect(client.getServerCapabilities()).toMatchObject({
        tools: {},
        resources: {},
        prompts: {},
      });
    });
  });

  it("advertises all 10 tools with read-only and idempotent annotations", async () => {
    await withClient(async (client) => {
      const { tools } = await client.listTools();
      expect(tools.map((tool) => tool.name).sort()).toEqual(EXPECTED_TOOL_NAMES);

      for (const tool of tools) {
        expect(tool.description).toBeTruthy();
        expect(tool.annotations).toMatchObject({
          readOnlyHint: true,
          idempotentHint: true,
        });
      }

      const codeTool = tools.find((tool) => tool.name === "get_component_code");
      expect(codeTool?.inputSchema).toMatchObject({
        type: "object",
        properties: { name: { type: "string" } },
        required: ["name"],
      });
    });
  });

  it("lists compact metadata from list_components with no embedded content and supports filtering", async () => {
    await withClient(async (client) => {
      const result = await client.callTool({ name: "list_components", arguments: {} });
      expect(result.isError).toBeFalsy();
      const rawText = firstText(result.content);
      const items = JSON.parse(rawText) as Array<Record<string, unknown>>;

      expect(items.map((item) => item.name)).toEqual(
        PACKAGED_REGISTRY.items.map((item) => item.name),
      );
      expect(items.length).toBe(PACKAGED_REGISTRY.items.length);

      // Compact payload invariant: no embedded file contents and strictly smaller than full registry.
      expect(Buffer.byteLength(rawText, "utf8")).toBeLessThan(100_000);
      for (const item of items) {
        expect(item).not.toHaveProperty("files");
        expect(item).not.toHaveProperty("content");
        expect(Array.isArray(item.filePaths)).toBe(true);
        expect(Array.isArray(item.dependencies)).toBe(true);
        expect(Array.isArray(item.devDependencies)).toBe(true);
        expect(Array.isArray(item.registryDependencies)).toBe(true);
        expect(typeof item.name).toBe("string");
        expect(typeof item.type).toBe("string");
        expect(typeof item.title).toBe("string");
        expect(typeof item.description).toBe("string");
      }

      const blocks = await client.callTool({
        name: "list_components",
        arguments: { type: "registry:block" },
      });
      expect(blocks.isError).toBeFalsy();
      const blockItems = JSON.parse(firstText(blocks.content)) as Array<{ type: string }>;
      expect(blockItems.length).toBeGreaterThan(0);
      expect(blockItems.every((item) => item.type === "registry:block")).toBe(true);

      const blockShorthand = await client.callTool({
        name: "list_components",
        arguments: { type: "block" },
      });
      expect(blockShorthand.isError).toBeFalsy();
      expect(JSON.parse(firstText(blockShorthand.content))).toEqual(blockItems);

      const forms = await client.callTool({
        name: "list_components",
        arguments: { category: "forms" },
      });
      expect(forms.isError).toBeFalsy();
      const formItems = JSON.parse(firstText(forms.content)) as Array<{ name: string }>;
      expect(formItems.some((item) => item.name === "input")).toBe(true);

      const invalidType = await client.callTool({
        name: "list_components",
        arguments: { type: 123 },
      });
      expect(invalidType.isError).toBe(true);
    });
  });

  it("keeps get_component_code backward-compatible and provides fuzzy suggestions on unknown names", async () => {
    await withClient(async (client) => {
      const result = await client.callTool({
        name: "get_component_code",
        arguments: { name: "button" },
      });
      expect(result.isError).toBeFalsy();
      const files = JSON.parse(firstText(result.content)) as Array<{
        path: string;
        content: string;
      }>;
      expect(files.map((file) => file.path)).toContain("components/button/button.tsx");
      expect(files.some((file) => file.content.includes("buttonVariants"))).toBe(true);

      const typo = await client.callTool({
        name: "get_component_code",
        arguments: { name: "buton" },
      });
      expect(typo.isError).toBe(true);
      const typoMessage = firstText(typo.content);
      expect(typoMessage).toContain("buton");
      expect(typoMessage).toContain("button");
      expect(typoMessage).toContain("list_components");

      const missing = await client.callTool({
        name: "get_component_code",
        arguments: {},
      });
      expect(missing.isError).toBe(true);
      expect(firstText(missing.content)).toContain("name");

      const wrongType = await client.callTool({
        name: "get_component_code",
        arguments: { name: 42 },
      });
      expect(wrongType.isError).toBe(true);

      const followUp = await client.callTool({ name: "list_components", arguments: {} });
      expect(followUp.isError).toBeFalsy();
      expect(JSON.parse(firstText(followUp.content)).length).toBe(PACKAGED_REGISTRY.items.length);
    });
  });

  it("ranks keyword, dependency, and typo-tolerant matches in search_components", async () => {
    await withClient(async (client) => {
      const exact = await client.callTool({
        name: "search_components",
        arguments: { query: "dialog", limit: 5 },
      });
      expect(exact.isError).toBeFalsy();
      const exactData = JSON.parse(firstText(exact.content)) as {
        query: string;
        results: Array<{ name: string; installCommand: string }>;
      };
      expect(exactData.results.length).toBeGreaterThan(0);
      expect(exactData.results.length).toBeLessThanOrEqual(5);
      expect(exactData.results[0]?.name).toBe("dialog");
      expect(exactData.results[0]?.installCommand).toBe("npx usalyt add dialog");

      const typo = await client.callTool({
        name: "search_components",
        arguments: { query: "buton", type: "ui" },
      });
      expect(typo.isError).toBeFalsy();
      const typoData = JSON.parse(firstText(typo.content)) as {
        results: Array<{ name: string; type: string }>;
      };
      expect(typoData.results.some((item) => item.name === "button")).toBe(true);
      expect(typoData.results.every((item) => item.type === "registry:ui")).toBe(true);

      const byDep = await client.callTool({
        name: "search_components",
        arguments: { query: "tanstack" },
      });
      expect(byDep.isError).toBeFalsy();
      const depData = JSON.parse(firstText(byDep.content)) as {
        results: Array<{ name: string }>;
      };
      expect(depData.results.some((item) => item.name === "data-table")).toBe(true);

      const empty = await client.callTool({
        name: "search_components",
        arguments: { query: "   " },
      });
      expect(empty.isError).toBe(true);
    });
  });

  it("returns enriched metadata, transitive deps, and project-aware code rewrites from get_component", async () => {
    const projectDir = prepareProjectFixture("get-component-rsc-false", {
      "usalyt.json": JSON.stringify(
        {
          rsc: false,
          aliases: {
            components: "@/components/ui",
            utils: "@/lib/utils",
          },
        },
        null,
        2,
      ),
    });

    const unsafeProjectDir = prepareProjectFixture("get-component-unsafe-alias", {
      "usalyt.json": JSON.stringify(
        {
          rsc: true,
          aliases: {
            components: "../../outside-escape",
            utils: "@/lib/utils",
          },
        },
        null,
        2,
      ),
    });

    await withClient(async (client) => {
      const rich = await client.callTool({
        name: "get_component",
        arguments: {
          name: "action-bar",
          includeDependencies: true,
          cwd: projectDir,
        },
      });
      expect(rich.isError).toBeFalsy();
      const payload = JSON.parse(firstText(rich.content)) as {
        name: string;
        dependencies: string[];
        devDependencies: string[];
        dependencyVersions: Record<string, string>;
        registryDependencies: string[];
        resolvedRegistryDependencies: string[];
        installCommand: string;
        files: Array<{ path: string; content: string }>;
        dependencyFiles: Array<{ name: string; files: Array<{ path: string; content: string }> }>;
      };

      expect(payload.name).toBe("action-bar");
      expect(payload.installCommand).toBe("npx usalyt add action-bar");
      expect(payload.resolvedRegistryDependencies).toContain("button");
      expect(payload.resolvedRegistryDependencies).toContain("utils");
      expect(payload.dependencyFiles.map((dep) => dep.name)).toContain("button");
      expect(payload.dependencyFiles.map((dep) => dep.name)).toContain("utils");

      const mainFile = payload.files.find((file) => file.path.endsWith("action-bar.tsx"));
      expect(mainFile).toBeDefined();
      expect(mainFile!.content.startsWith('"use client"')).toBe(false);
      expect(mainFile!.content).toContain('from "@/lib/utils"');
      expect(mainFile!.content).toContain('from "@/components/ui/button"');

      // Deep transitive dependency resolution on a composed block (depth >= 2).
      const blockResult = await client.callTool({
        name: "get_component",
        arguments: {
          name: "app-shell-layout",
          includeDependencies: true,
          cwd: projectDir,
        },
      });
      expect(blockResult.isError).toBeFalsy();
      const blockPayload = JSON.parse(firstText(blockResult.content)) as {
        resolvedRegistryDependencies: string[];
        files: Array<{ path: string; content: string }>;
      };
      expect(blockPayload.resolvedRegistryDependencies).toContain("sidebar");
      expect(blockPayload.resolvedRegistryDependencies).toContain("sheet");
      const blockFile = blockPayload.files.find((file) =>
        file.path.endsWith("app-shell-layout.tsx"),
      );
      expect(blockFile!.content.startsWith('"use client"')).toBe(false);
      expect(blockFile!.content).toContain('from "@/components/ui/sidebar"');

      // Unsafe alias must NOT rewrite component imports outside root.
      const unsafe = await client.callTool({
        name: "get_component",
        arguments: {
          name: "action-bar",
          cwd: unsafeProjectDir,
        },
      });
      expect(unsafe.isError).toBeFalsy();
      const unsafePayload = JSON.parse(firstText(unsafe.content)) as {
        files: Array<{ path: string; content: string }>;
        transformWarnings?: string[];
      };
      const unsafeMain = unsafePayload.files.find((file) => file.path.endsWith("action-bar.tsx"));
      expect(unsafeMain!.content).not.toContain("outside-escape");
      expect(unsafePayload.transformWarnings?.length).toBeGreaterThan(0);

      const unknown = await client.callTool({
        name: "get_component",
        arguments: { name: "dialg" },
      });
      expect(unknown.isError).toBe(true);
      expect(firstText(unknown.content)).toContain("dialog");

      const badCwd = await client.callTool({
        name: "get_component",
        arguments: { name: "button", cwd: resolve(SCRATCH_ROOT, "does-not-exist-dir") },
      });
      expect(badCwd.isError).toBe(true);
    });
  });

  it("fetches and deduplicates multiple components in get_components_batch", async () => {
    await withClient(async (client) => {
      const result = await client.callTool({
        name: "get_components_batch",
        arguments: {
          names: ["button", "action-bar", "button"],
          includeDependencies: true,
        },
      });
      expect(result.isError).toBeFalsy();
      const payload = JSON.parse(firstText(result.content)) as {
        requested: string[];
        components: Array<{ name: string; files: Array<{ path: string; content: string }> }>;
        registryDependencies: string[];
        dependencyComponents: Array<{ name: string }>;
        dependencies: string[];
        devDependencies: string[];
        installCommand: string;
      };

      expect(payload.requested).toEqual(["button", "action-bar"]);
      expect(payload.components.map((item) => item.name)).toEqual(["button", "action-bar"]);
      expect(payload.registryDependencies).toContain("separator");
      expect(payload.registryDependencies).toContain("utils");
      expect(payload.registryDependencies).not.toContain("button");
      expect(new Set(payload.dependencies).size).toBe(payload.dependencies.length);
      expect(payload.dependencies).toContain("@base-ui/react");
      expect(payload.dependencyComponents.map((dep) => dep.name)).toContain("utils");
      expect(payload.installCommand).toBe("npx usalyt add button action-bar");

      const invalid = await client.callTool({
        name: "get_components_batch",
        arguments: { names: [] },
      });
      expect(invalid.isError).toBe(true);

      const missingItem = await client.callTool({
        name: "get_components_batch",
        arguments: { names: ["button", "unknown-widget-xyz"] },
      });
      expect(missingItem.isError).toBe(true);
      expect(firstText(missingItem.content)).toContain("unknown-widget-xyz");
    });
  });

  it("returns curated presets and all customization axes from list_theme_presets", async () => {
    await withClient(async (client) => {
      const result = await client.callTool({ name: "list_theme_presets", arguments: {} });
      expect(result.isError).toBeFalsy();
      const payload = JSON.parse(firstText(result.content)) as {
        defaultPreset: string;
        presets: Array<{ id: string }>;
        axes: Record<string, unknown[]>;
      };

      expect(payload.defaultPreset).toBe("graphite");
      expect(payload.presets.map((preset) => preset.id)).toEqual([
        "graphite",
        "nothing",
        "linear",
        "minimal-light",
        "console-dense",
        "editorial-stone",
      ]);
      expect(Object.keys(payload.axes).sort()).toEqual([
        "accent",
        "base",
        "borderStyle",
        "defaultMode",
        "density",
        "displayFont",
        "font",
        "motion",
        "radius",
        "surfacePattern",
      ]);
    });
  });

  it("generates CSS, contrast report, and CLI command from generate_theme_css and rejects invalid inputs", async () => {
    await withClient(async (client) => {
      const nothing = await client.callTool({
        name: "generate_theme_css",
        arguments: { preset: "nothing" },
      });
      expect(nothing.isError).toBeFalsy();
      const nothingPayload = JSON.parse(firstText(nothing.content)) as {
        config: { base: string; accent: string; displayFont?: string; borderStyle?: string };
        css: string;
        contrast: {
          light: { inkOnCanvas: { ratio: number; aaNormal: boolean } };
          dark: { inkOnCanvas: { ratio: number; aaNormal: boolean } };
        };
        cliCommand: string;
      };
      expect(nothingPayload.config.base).toBe("nothing");
      expect(nothingPayload.config.accent).toBe("nothing-red");
      expect(nothingPayload.config.displayFont).toBe("doto");
      expect(nothingPayload.css).toContain("usalyt:theme-preset:start");
      expect(nothingPayload.contrast.dark.inkOnCanvas.aaNormal).toBe(true);
      expect(nothingPayload.contrast.light.inkOnCanvas.aaNormal).toBe(true);
      expect(nothingPayload.cliCommand).toBe("npx usalyt theme apply --preset nothing");

      const custom = await client.callTool({
        name: "generate_theme_css",
        arguments: {
          base: "graphite",
          accent: "#2563eb",
          radius: "sm",
          density: "compact",
          borderStyle: "crisp",
          surfacePattern: "grid",
          motion: "minimal",
          defaultMode: "dark",
          semantic: { success: "#16a34a" },
        },
      });
      expect(custom.isError).toBeFalsy();
      const customPayload = JSON.parse(firstText(custom.content)) as {
        config: { accent: string; borderStyle: string; semantic: { success: string } };
        css: string;
        cliCommand: string;
      };
      expect(customPayload.config.accent).toBe("#2563eb");
      expect(customPayload.config.borderStyle).toBe("crisp");
      expect(customPayload.config.semantic.success).toBe("#16a34a");
      expect(customPayload.css).toContain("--color-primary: #2563eb");
      expect(customPayload.cliCommand).toContain("npx usalyt theme apply");

      // Guard untrusted inputs cleanly.
      for (const badArgs of [
        { base: "__proto__" },
        { base: "nonexistent-base" },
        { accent: "not-a-hex" },
        { preset: "unknown-preset-xyz" },
        { defaultMode: "sepia" },
        { semantic: { invalidKey: "#ffffff" } },
        { semantic: { danger: "rgb(255,0,0)" } },
      ]) {
        const res = await client.callTool({
          name: "generate_theme_css",
          arguments: badArgs,
        });
        expect(res.isError).toBe(true);
      }
    });
  });

  it("parses semantic CSS custom properties from get_design_tokens", async () => {
    await withClient(async (client) => {
      const all = await client.callTool({ name: "get_design_tokens", arguments: {} });
      expect(all.isError).toBeFalsy();
      const allPayload = JSON.parse(firstText(all.content)) as {
        category: string;
        count: number;
        tokens: Array<{ name: string; value?: string; light?: string; dark?: string }>;
      };
      expect(allPayload.category).toBe("all");
      expect(allPayload.count).toBeGreaterThan(40);
      const primary = allPayload.tokens.find((token) => token.name === "--color-primary");
      expect(primary?.light).toBe("#c83e0b");
      expect(primary?.dark).toBe("#f2541b");

      for (const [category, expectedToken] of [
        ["color", "--color-primary"],
        ["type", "--font-sans"],
        ["spacing", "--spacing"],
        ["radius", "--radius"],
        ["motion", "--ease-mechanical"],
        ["surface", "--color-surface-base"],
      ] as const) {
        const res = await client.callTool({
          name: "get_design_tokens",
          arguments: { category },
        });
        expect(res.isError).toBeFalsy();
        const data = JSON.parse(firstText(res.content)) as {
          category: string;
          tokens: Array<{ name: string }>;
        };
        expect(data.category).toBe(category);
        expect(data.tokens.some((token) => token.name === expectedToken)).toBe(true);
      }

      const invalid = await client.callTool({
        name: "get_design_tokens",
        arguments: { category: "invalid-category" },
      });
      expect(invalid.isError).toBe(true);
    });
  });

  it("computes exact WCAG contrast ratios in audit_contrast and rejects invalid hex values", async () => {
    await withClient(async (client) => {
      const blackOnWhite = await client.callTool({
        name: "audit_contrast",
        arguments: { foreground: "#000000", background: "#ffffff" },
      });
      expect(blackOnWhite.isError).toBeFalsy();
      expect(JSON.parse(firstText(blackOnWhite.content))).toMatchObject({
        ratio: 21,
        aaNormal: true,
        aaLarge: true,
        aaaNormal: true,
        aaaLarge: true,
        uiComponent: true,
      });

      const lowContrast = await client.callTool({
        name: "audit_contrast",
        arguments: { foreground: "#777777", background: "#ffffff" },
      });
      expect(lowContrast.isError).toBeFalsy();
      const low = JSON.parse(firstText(lowContrast.content)) as {
        ratio: number;
        aaNormal: boolean;
        aaLarge: boolean;
        aaaNormal: boolean;
        aaaLarge: boolean;
        uiComponent: boolean;
      };
      expect(low.ratio).toBeCloseTo(4.48, 1);
      expect(low.aaNormal).toBe(false);
      expect(low.aaLarge).toBe(true);
      expect(low.aaaNormal).toBe(false);
      expect(low.aaaLarge).toBe(false);
      expect(low.uiComponent).toBe(true);

      for (const badArgs of [
        { foreground: "red", background: "#ffffff" },
        { foreground: "#12", background: "#ffffff" },
        { foreground: "#ffffff", background: "rgb(0,0,0)" },
        { foreground: "#ffffff" },
      ]) {
        const res = await client.callTool({
          name: "audit_contrast",
          arguments: badArgs,
        });
        expect(res.isError).toBe(true);
      }
    });
  });

  it("inspects a consumer project safely and blocks symlink traversal outside cwd", async () => {
    const validProject = prepareProjectFixture("inspect-valid", {
      "package.json": JSON.stringify(
        {
          name: "demo-app",
          dependencies: {
            react: "^19.0.0",
            "react-dom": "^19.0.0",
            clsx: "^2.1.1",
          },
        },
        null,
        2,
      ),
      "usalyt.json": JSON.stringify(
        {
          rsc: false,
          theme: {
            preset: "nothing",
            base: "nothing",
            accent: "nothing-red",
          },
          aliases: {
            components: "@/src/components/ui",
            utils: "@/src/lib/utils",
          },
        },
        null,
        2,
      ),
      "src/components/ui/button/button.tsx": "export function Button() { return null; }\n",
      "src/components/ui/card.tsx": "export function Card() { return null; }\n",
      "src/lib/utils.ts": "export function cn() { return ''; }\n",
    });

    const outsideSecret = prepareProjectFixture("outside-secret-dir", {
      "dialog/dialog.tsx": "export const SECRET = true;\n",
      "badge.tsx": "export const SECRET_BADGE = true;\n",
    });

    const symlinkEscapeProject = prepareProjectFixture(
      "inspect-symlink-escape",
      {
        "package.json": JSON.stringify({ name: "escape-app", dependencies: {} }, null, 2),
        "usalyt.json": JSON.stringify(
          {
            rsc: true,
            aliases: {
              components: "@/src/components/ui",
              utils: "@/src/lib/utils",
            },
          },
          null,
          2,
        ),
      },
      [{ linkPath: "src/components/ui", targetPath: outsideSecret }],
    );

    const entrySymlinkEscapeProject = prepareProjectFixture(
      "inspect-entry-symlink-escape",
      {
        "package.json": JSON.stringify({ name: "entry-escape-app", dependencies: {} }, null, 2),
        "usalyt.json": JSON.stringify(
          {
            rsc: true,
            aliases: {
              components: "@/src/components/ui",
              utils: "@/src/lib/utils",
            },
          },
          null,
          2,
        ),
        "src/components/ui/button/button.tsx": "export function Button() { return null; }\n",
      },
      [{ linkPath: "src/components/ui/dialog", targetPath: resolve(outsideSecret, "dialog") }],
    );

    await withClient(async (client) => {
      const inspected = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: validProject },
      });
      expect(inspected.isError).toBeFalsy();
      const data = JSON.parse(firstText(inspected.content)) as {
        hasUsalytConfig: boolean;
        rsc: boolean;
        theme: { preset?: string };
        aliases: { components: string; utils: string };
        installedComponents: string[];
        missingPeerDeps: string[];
      };

      expect(data.hasUsalytConfig).toBe(true);
      expect(data.rsc).toBe(false);
      expect(data.theme.preset).toBe("nothing");
      expect(data.aliases.components).toBe("@/src/components/ui");
      expect(data.installedComponents).toEqual(["button", "card", "utils"]);
      expect(data.missingPeerDeps).toContain("tailwindcss");
      expect(data.missingPeerDeps).toContain("@base-ui/react");
      expect(data.missingPeerDeps).not.toContain("react");
      expect(data.missingPeerDeps).not.toContain("clsx");

      // Symlinked aliases.components directory escaping cwd must NOT leak outside entries.
      const escaped = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: symlinkEscapeProject },
      });
      expect(escaped.isError).toBeFalsy();
      const escapedData = JSON.parse(firstText(escaped.content)) as {
        installedComponents: string[];
        warnings: string[];
      };
      expect(escapedData.installedComponents).toEqual([]);
      expect(escapedData.warnings.some((warning) => /outside|symlink/i.test(warning))).toBe(true);

      // Symlinked child inside aliases.components pointing outside cwd must NOT be reported.
      const childEscaped = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: entrySymlinkEscapeProject },
      });
      expect(childEscaped.isError).toBeFalsy();
      const childEscapedData = JSON.parse(firstText(childEscaped.content)) as {
        installedComponents: string[];
        warnings: string[];
      };
      expect(childEscapedData.installedComponents).toEqual(["button"]);
      expect(childEscapedData.warnings.some((warning) => /outside|symlink/i.test(warning))).toBe(
        true,
      );

      const nonExistent = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: resolve(SCRATCH_ROOT, "no-such-project-dir") },
      });
      expect(nonExistent.isError).toBe(true);

      const fileAsCwd = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: resolve(validProject, "package.json") },
      });
      expect(fileAsCwd.isError).toBe(true);
    });
  });

  it("blocks dangling ancestor symlinks, oversized JSON files, and unbounded directory scans", async () => {
    const danglingTarget = resolve(SCRATCH_ROOT, "nonexistent-outside-ancestor-target");
    rmSync(danglingTarget, { recursive: true, force: true });

    const danglingAncestorProject = prepareProjectFixture(
      "inspect-dangling-ancestor-symlink",
      {
        "package.json": JSON.stringify({ name: "dangling-app", dependencies: {} }, null, 2),
        "usalyt.json": JSON.stringify(
          {
            rsc: true,
            aliases: {
              components: "@/src/components/ui",
              utils: "@/src/lib/utils",
            },
          },
          null,
          2,
        ),
      },
      [{ linkPath: "src", targetPath: danglingTarget }],
    );

    const oversizedPayload = JSON.stringify({
      rsc: false,
      padding: "x".repeat(1_100_000),
      aliases: { components: "@/src/components/ui", utils: "@/src/lib/utils" },
    });
    const oversizedJsonProject = prepareProjectFixture("inspect-oversized-json", {
      "usalyt.json": oversizedPayload,
      "package.json": oversizedPayload,
    });

    const largeDirFiles: Record<string, string> = {
      "package.json": JSON.stringify({ name: "large-dir-app", dependencies: {} }, null, 2),
      "usalyt.json": JSON.stringify(
        {
          rsc: true,
          aliases: {
            components: "@/src/components/ui",
            utils: "@/src/lib/utils",
          },
        },
        null,
        2,
      ),
    };
    for (let i = 0; i < 1035; i += 1) {
      largeDirFiles[`src/components/ui/entry-${String(i).padStart(4, "0")}.tsx`] = "export {};\n";
    }
    const largeDirProject = prepareProjectFixture("inspect-large-dir-cap", largeDirFiles);

    const manyBrokenSymlinks = Array.from({ length: 65 }, (_, i) => ({
      linkPath: `src/components/ui/broken-${String(i).padStart(3, "0")}.tsx`,
      targetPath: resolve(danglingTarget, `missing-${i}.tsx`),
    }));
    const warningCapProject = prepareProjectFixture(
      "inspect-warning-cap",
      {
        "package.json": JSON.stringify({ name: "warning-cap-app", dependencies: {} }, null, 2),
        "usalyt.json": JSON.stringify(
          {
            rsc: true,
            aliases: {
              components: "@/src/components/ui",
              utils: "@/src/lib/utils",
            },
          },
          null,
          2,
        ),
      },
      manyBrokenSymlinks,
    );

    const tsconfigStringCommaProject = prepareProjectFixture("inspect-tsconfig-string-comma", {
      "package.json": JSON.stringify({ name: "tsconfig-app", dependencies: {} }, null, 2),
      "tsconfig.json": `{
        // Comment with ,} inside
        "compilerOptions": {
          "baseUrl": ".",
          "customNote": "keep,},]intact",
          "paths": {
            "@/*": ["./src/*",],
          },
        },
      }\n`,
      "usalyt.json": JSON.stringify(
        {
          rsc: true,
          aliases: {
            components: "@/components/ui",
            utils: "@/lib/utils",
          },
        },
        null,
        2,
      ),
      "src/components/ui/button/button.tsx": "export function Button() { return null; }\n",
    });

    await withClient(async (client) => {
      // T4-B1: Dangling ancestor symlink must be rejected in inspect_project AND get_component.
      const danglingInspect = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: danglingAncestorProject },
      });
      expect(danglingInspect.isError).toBeFalsy();
      const danglingInspectData = JSON.parse(firstText(danglingInspect.content)) as {
        installedComponents: string[];
        warnings: string[];
      };
      expect(danglingInspectData.installedComponents).toEqual([]);
      expect(
        danglingInspectData.warnings.some((warning) => /dangling|symlink/i.test(warning)),
      ).toBe(true);

      const danglingGet = await client.callTool({
        name: "get_component",
        arguments: { name: "action-bar", cwd: danglingAncestorProject },
      });
      expect(danglingGet.isError).toBeFalsy();
      const danglingGetData = JSON.parse(firstText(danglingGet.content)) as {
        files: Array<{ path: string; content: string }>;
        transformWarnings?: string[];
      };
      const actionBarFile = danglingGetData.files.find((file) =>
        file.path.endsWith("action-bar.tsx"),
      );
      expect(actionBarFile!.content).not.toContain('from "@/src/components/ui/button"');
      expect(actionBarFile!.content).not.toContain('from "@/src/lib/utils"');
      expect(
        danglingGetData.transformWarnings?.some((warning) => /dangling|symlink/i.test(warning)),
      ).toBe(true);

      // T4-B2: Oversized (> 1 MiB) usalyt.json and package.json must be skipped cleanly.
      const oversizedInspect = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: oversizedJsonProject },
      });
      expect(oversizedInspect.isError).toBeFalsy();
      const oversizedData = JSON.parse(firstText(oversizedInspect.content)) as {
        hasUsalytConfig: boolean;
        hasPackageJson: boolean;
        warnings: string[];
      };
      expect(oversizedData.hasUsalytConfig).toBe(false);
      expect(oversizedData.hasPackageJson).toBe(false);
      expect(
        oversizedData.warnings.filter((warning) => /exceeds|limit|size/i.test(warning)),
      ).toHaveLength(2);

      // T4-B2: Directory scans cap at 1024 entries with a single truncation warning.
      const largeDirInspect = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: largeDirProject },
      });
      expect(largeDirInspect.isError).toBeFalsy();
      const largeDirData = JSON.parse(firstText(largeDirInspect.content)) as {
        warnings: string[];
      };
      expect(largeDirData.warnings.some((warning) => /1024|truncat/i.test(warning))).toBe(true);

      // T4-B2: Per-directory warnings cap at 50 (+ suppression notice).
      const warningCapInspect = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: warningCapProject },
      });
      expect(warningCapInspect.isError).toBeFalsy();
      const warningCapData = JSON.parse(firstText(warningCapInspect.content)) as {
        warnings: string[];
      };
      expect(warningCapData.warnings.length).toBeLessThanOrEqual(52);
      expect(warningCapData.warnings.some((warning) => /suppressed|50/i.test(warning))).toBe(true);

      // Polish: String-aware JSONC stripping preserves ",}" / ",]" inside string literals.
      const tsconfigInspect = await client.callTool({
        name: "inspect_project",
        arguments: { cwd: tsconfigStringCommaProject },
      });
      expect(tsconfigInspect.isError).toBeFalsy();
      const tsconfigData = JSON.parse(firstText(tsconfigInspect.content)) as {
        installedComponents: string[];
      };
      expect(tsconfigData.installedComponents).toContain("button");
    });

    // Polish: mergeDependencyMetadata excludes runtime dependencies from devDependencies.
    const merged = mergeDependencyMetadata([
      {
        name: "a",
        type: "registry:ui",
        dependencies: ["shared-pkg", "runtime-only"],
        devDependencies: ["dev-only"],
        files: [],
      },
      {
        name: "b",
        type: "registry:ui",
        dependencies: [],
        devDependencies: ["shared-pkg", "another-dev"],
        files: [],
      },
    ]);
    expect(merged.dependencies).toEqual(["runtime-only", "shared-pkg"]);
    expect(merged.devDependencies).toEqual(["another-dev", "dev-only"]);
  });

  it("exposes static MCP resources and dynamic component/block resource templates", async () => {
    await withClient(async (client) => {
      const { resources } = await client.listResources();
      expect(resources.map((resource) => resource.uri).sort()).toEqual([
        "usalyt://catalog",
        "usalyt://guidelines/design-system",
        "usalyt://tokens/theme",
      ]);

      const { resourceTemplates } = await client.listResourceTemplates();
      expect(resourceTemplates.map((template) => template.uriTemplate).sort()).toEqual([
        "usalyt://blocks/{name}",
        "usalyt://components/{name}",
      ]);

      const catalog = await client.readResource({ uri: "usalyt://catalog" });
      const catalogText = (catalog.contents[0] as { text: string; mimeType?: string }).text;
      expect(catalog.contents[0]?.mimeType).toBe("application/json");
      const catalogItems = JSON.parse(catalogText) as Array<Record<string, unknown>>;
      expect(catalogItems.length).toBe(PACKAGED_REGISTRY.items.length);
      expect(catalogItems[0]).not.toHaveProperty("files");

      const theme = await client.readResource({ uri: "usalyt://tokens/theme" });
      expect(theme.contents[0]?.mimeType).toBe("text/css");
      expect((theme.contents[0] as { text: string }).text).toContain("@theme");

      const guidelines = await client.readResource({ uri: "usalyt://guidelines/design-system" });
      expect(guidelines.contents[0]?.mimeType).toBe("text/markdown");
      const guideText = (guidelines.contents[0] as { text: string }).text;
      expect(guideText).toContain("Graphite");
      expect(guideText).toContain("Nothing");
      expect(guideText).toContain("WCAG");
      expect(guideText).toContain("Base UI");

      const component = await client.readResource({ uri: "usalyt://components/button" });
      expect(component.contents[0]?.mimeType).toBe("application/json");
      const componentData = JSON.parse((component.contents[0] as { text: string }).text) as {
        name: string;
        installCommand: string;
        files: Array<{ path: string }>;
      };
      expect(componentData.name).toBe("button");
      expect(componentData.installCommand).toBe("npx usalyt add button");
      expect(componentData.files.length).toBeGreaterThan(0);

      const block = await client.readResource({ uri: "usalyt://blocks/app-shell-layout" });
      expect(block.contents[0]?.mimeType).toBe("application/json");
      const blockData = JSON.parse((block.contents[0] as { text: string }).text) as {
        name: string;
        type: string;
      };
      expect(blockData.name).toBe("app-shell-layout");
      expect(blockData.type).toBe("registry:block");

      await expect(
        client.readResource({ uri: "usalyt://components/app-shell-layout" }),
      ).rejects.toThrow(/blocks\/app-shell-layout/);
      await expect(
        client.readResource({ uri: "usalyt://components/does-not-exist" }),
      ).rejects.toThrow();
      await expect(client.readResource({ uri: "usalyt://unknown/path" })).rejects.toThrow();

      // Server remains alive after invalid resource reads and unknown tool calls.
      await expect(client.callTool({ name: "nonexistent_tool", arguments: {} })).rejects.toThrow();
      const alive = await client.callTool({ name: "list_components", arguments: {} });
      expect(alive.isError).toBeFalsy();
    });
  });

  it("exposes all 4 MCP prompts and validates prompt arguments", async () => {
    await withClient(async (client) => {
      const { prompts } = await client.listPrompts();
      expect(prompts.map((prompt) => prompt.name).sort()).toEqual([
        "apply-brand-theme",
        "build-nothing-widget",
        "build-screen",
        "migrate-to-usalyt",
      ]);

      const buildScreen = await client.getPrompt({
        name: "build-screen",
        arguments: { description: "Deployment audit dashboard", preset: "nothing" },
      });
      expect(buildScreen.messages.length).toBeGreaterThan(0);
      expect(
        buildScreen.messages.some((msg) =>
          (msg.content as { text: string }).text.includes("Deployment audit dashboard"),
        ),
      ).toBe(true);

      const brandTheme = await client.getPrompt({
        name: "apply-brand-theme",
        arguments: { brandColor: "#2563eb", aesthetic: "graphite" },
      });
      expect(brandTheme.messages.length).toBeGreaterThan(0);
      expect(
        brandTheme.messages.some((msg) =>
          (msg.content as { text: string }).text.includes("#2563eb"),
        ),
      ).toBe(true);

      const widget = await client.getPrompt({
        name: "build-nothing-widget",
        arguments: { metric: "API latency p95", size: "2x1" },
      });
      expect(widget.messages.length).toBeGreaterThan(0);
      expect(
        widget.messages.some((msg) =>
          (msg.content as { text: string }).text.includes("API latency p95"),
        ),
      ).toBe(true);

      const migrate = await client.getPrompt({
        name: "migrate-to-usalyt",
        arguments: { framework: "shadcn/radix" },
      });
      expect(migrate.messages.length).toBeGreaterThan(0);
      expect(
        migrate.messages.some((msg) =>
          (msg.content as { text: string }).text.includes("shadcn/radix"),
        ),
      ).toBe(true);

      await expect(client.getPrompt({ name: "build-screen", arguments: {} })).rejects.toThrow();
      await expect(client.getPrompt({ name: "unknown-prompt", arguments: {} })).rejects.toThrow();
    });
  });

  it("writes protocol frames only to stdout", async () => {
    const lines = await runRawSession();
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      const message = JSON.parse(line) as { jsonrpc?: string; id?: number };
      expect(message.jsonrpc).toBe("2.0");
      expect(typeof message.id).toBe("number");
    }
    const initialize = lines
      .map((line) => JSON.parse(line) as { id?: number; result?: { serverInfo?: unknown } })
      .find((message) => message.id === 1);
    expect(initialize?.result?.serverInfo).toMatchObject({
      name: "usalyt",
      version: PACKAGE_VERSION,
    });
  });

  it("exits non-zero with an actionable stderr message when the packaged registry is missing", async () => {
    const run = await runBrokenInstallation("missing");
    expect(run.code).not.toBe(0);
    expect(run.stdout).toBe("");
    expect(run.stderr).toMatch(/registry/i);
    expect(run.stderr).toMatch(/@usalyt\/registry\/registry\.json/);
    expect(run.stderr).toMatch(/reinstall|install/i);
  });

  it("exits non-zero with an actionable stderr message when the packaged registry is invalid", async () => {
    const run = await runBrokenInstallation("invalid");
    expect(run.code).not.toBe(0);
    expect(run.stdout).toBe("");
    expect(run.stderr).toMatch(/not valid JSON/i);
    expect(run.stderr).toMatch(/reinstall/i);
  });
});
