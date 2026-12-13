import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const cliRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distEntry = path.join(cliRoot, "dist", "index.mjs");
const registryJsonPath = path.resolve(cliRoot, "..", "registry", "registry.json");

function makeConsumer(label) {
  const scratchRoot = path.join(cliRoot, ".tmp");
  fs.mkdirSync(scratchRoot, { recursive: true });
  const scratch = fs.mkdtempSync(path.join(scratchRoot, `test-${label}-`));
  const consumer = path.join(scratch, "consumer");
  fs.mkdirSync(consumer, { recursive: true });
  return { scratch, consumer };
}

function runCli(args, { cwd, entry = distEntry } = {}) {
  return spawnSync(process.execPath, [entry, ...args], {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      NO_COLOR: "1",
      FORCE_COLOR: "0",
      CI: "1",
      TERM: "dumb",
    },
  });
}

function runInit(consumer) {
  const result = runCli(["init", "--yes"], { cwd: consumer });
  assert.equal(result.status, 0, `init failed:\n${result.stdout}\n${result.stderr}`);
  return result;
}

function listFiles(root) {
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        files.push(path.relative(root, full).split(path.sep).join("/"));
      }
    }
  };
  if (fs.existsSync(root)) {
    walk(root);
  }
  return files.sort();
}

function sha256(file) {
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function readRegistryNames() {
  const registry = JSON.parse(fs.readFileSync(registryJsonPath, "utf8"));
  return registry.items.map((item) => item.name);
}

test("help reports the Usalyt identity and package version", () => {
  const expectedVersion = JSON.parse(
    fs.readFileSync(path.join(cliRoot, "package.json"), "utf8"),
  ).version;
  const { consumer } = makeConsumer("identity");
  const help = runCli(["--help"], { cwd: consumer });
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /usalyt/);
  assert.doesNotMatch(help.stdout, /tu-ui/);

  const version = runCli(["--version"], { cwd: consumer });
  assert.equal(version.status, 0, version.stderr);
  assert.equal(version.stdout.trim(), expectedVersion);
});

test("init creates usalyt.json and a second init refuses to overwrite it", () => {
  const { consumer } = makeConsumer("init");
  runInit(consumer);

  const configPath = path.join(consumer, "usalyt.json");
  const before = fs.readFileSync(configPath);
  const config = JSON.parse(before.toString("utf8"));

  assert.equal(config.aliases.components, "@/src/components/ui");
  assert.equal(config.aliases.utils, "@/src/lib/utils");
  assert.equal(JSON.stringify(config).includes("tu-ui"), false);
  assert.equal(JSON.stringify(config).includes("tu-ui.dev"), false);

  const second = runCli(["init", "--yes"], { cwd: consumer });
  assert.notEqual(second.status, 0);
  assert.match(second.stderr, /already exists/i);
  assert.match(second.stderr, /--overwrite/);
  assert.deepEqual(fs.readFileSync(configPath), before);
});

test("add button writes the component and utils, rewrites imports, and reports dependencies", () => {
  const { consumer } = makeConsumer("add-button");
  runInit(consumer);

  const result = runCli(["add", "button"], { cwd: consumer });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);

  const buttonPath = path.join(consumer, "src", "components", "ui", "button", "button.tsx");
  const buttonIndexPath = path.join(consumer, "src", "components", "ui", "button", "index.ts");
  const utilsPath = path.join(consumer, "src", "lib", "utils.ts");

  assert.ok(fs.existsSync(buttonPath), "button.tsx missing");
  assert.ok(fs.existsSync(buttonIndexPath), "button/index.ts missing");
  assert.ok(fs.existsSync(utilsPath), "lib/utils.ts missing");

  const button = fs.readFileSync(buttonPath, "utf8");
  assert.match(button, /from "\.\.\/\.\.\/\.\.\/lib\/utils"/);
  assert.doesNotMatch(button, /from "\.\.\/\.\.\/lib\/utils"/);

  assert.match(
    result.stdout,
    /pnpm add @base-ui\/react class-variance-authority clsx lucide-react tailwind-merge/,
  );
  assert.match(result.stdout, /not installed/i);
  assert.equal(fs.existsSync(path.join(consumer, "node_modules")), false);
});

test("add auth-form installs the block and its transitive registry dependencies", () => {
  const { consumer } = makeConsumer("add-auth-form");
  runInit(consumer);

  const result = runCli(["add", "auth-form"], { cwd: consumer });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);

  const base = path.join(consumer, "src", "components", "ui");
  for (const name of ["auth-form", "button", "card", "form", "input", "label"]) {
    assert.ok(fs.existsSync(path.join(base, name)), `${name} was not installed`);
  }
  assert.ok(fs.existsSync(path.join(consumer, "src", "lib", "utils.ts")));

  const block = fs.readFileSync(path.join(base, "auth-form", "auth-form.tsx"), "utf8");
  assert.match(block, /from "\.\.\/button"/);
  assert.match(block, /from "\.\.\/card"/);
  assert.match(block, /from "\.\.\/\.\.\/\.\.\/lib\/utils"/);
  assert.match(
    result.stdout,
    /pnpm add @base-ui\/react @hookform\/resolvers class-variance-authority clsx lucide-react react-hook-form tailwind-merge zod/,
  );
});

test("unknown components exit non-zero and write nothing", () => {
  const { consumer } = makeConsumer("unknown");
  runInit(consumer);
  const before = listFiles(consumer);

  const result = runCli(["add", "does-not-exist"], { cwd: consumer });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /unknown component/i);
  assert.deepEqual(listFiles(consumer), before);
});

test("add refuses to overwrite an existing file without --overwrite", () => {
  const { consumer } = makeConsumer("overwrite");
  runInit(consumer);
  runCli(["add", "button"], { cwd: consumer });

  const buttonPath = path.join(consumer, "src", "components", "ui", "button", "button.tsx");
  const utilsPath = path.join(consumer, "src", "lib", "utils.ts");
  fs.appendFileSync(buttonPath, "// local edit\n");
  fs.appendFileSync(utilsPath, "// local edit\n");
  const buttonBefore = sha256(buttonPath);
  const utilsBefore = sha256(utilsPath);

  const conflict = runCli(["add", "button"], { cwd: consumer });
  assert.notEqual(conflict.status, 0);
  assert.match(conflict.stderr, /--overwrite/);
  assert.equal(sha256(buttonPath), buttonBefore);
  assert.equal(sha256(utilsPath), utilsBefore);

  const overwrite = runCli(["add", "button", "--overwrite"], { cwd: consumer });
  assert.equal(overwrite.status, 0, `${overwrite.stdout}\n${overwrite.stderr}`);
  assert.equal(fs.readFileSync(buttonPath, "utf8").includes("// local edit"), false);
});

test("an alias escaping the consumer root is rejected before any write", () => {
  const { scratch, consumer } = makeConsumer("escape");
  runInit(consumer);
  const outside = path.resolve(consumer, "..", "..", `outside-${path.basename(scratch)}`);

  const configPath = path.join(consumer, "usalyt.json");
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  config.aliases.components = `../../${path.basename(outside)}`;
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n");
  const before = listFiles(consumer);

  const result = runCli(["add", "button"], { cwd: consumer });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /outside the consumer root/i);
  assert.deepEqual(listFiles(consumer), before);
  assert.equal(fs.existsSync(outside), false);

  const { consumer: absoluteConsumer } = makeConsumer("absolute");
  runInit(absoluteConsumer);
  const absoluteConfigPath = path.join(absoluteConsumer, "usalyt.json");
  const absoluteConfig = JSON.parse(fs.readFileSync(absoluteConfigPath, "utf8"));
  absoluteConfig.aliases.utils = "/tmp/usalyt-outside/utils.ts";
  fs.writeFileSync(absoluteConfigPath, JSON.stringify(absoluteConfig, null, 2) + "\n");
  const absoluteBefore = listFiles(absoluteConsumer);

  const absoluteResult = runCli(["add", "button"], { cwd: absoluteConsumer });
  assert.notEqual(absoluteResult.status, 0);
  assert.match(absoluteResult.stderr, /absolute/i);
  assert.deepEqual(listFiles(absoluteConsumer), absoluteBefore);
});

test("add accepts multiple component names in one invocation", () => {
  const { consumer } = makeConsumer("add-multiple");
  runInit(consumer);

  const result = runCli(["add", "button", "badge"], { cwd: consumer });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.ok(fs.existsSync(path.join(consumer, "src", "components", "ui", "button", "button.tsx")));
  assert.ok(fs.existsSync(path.join(consumer, "src", "components", "ui", "badge", "badge.tsx")));
});

test("list --json prints the packaged registry item names", () => {
  const { consumer } = makeConsumer("list-json");
  const human = runCli(["list"], { cwd: consumer });
  assert.equal(human.status, 0, human.stderr);
  assert.match(human.stdout, /button/);
  assert.match(human.stdout, /items/);

  const result = runCli(["list", "--json"], { cwd: consumer });
  assert.equal(result.status, 0, result.stderr);

  const parsed = JSON.parse(result.stdout);
  assert.deepEqual(
    parsed.items.map((item) => item.name),
    readRegistryNames(),
  );
  assert.equal(parsed.count, parsed.items.length);
  assert.ok(parsed.items.every((item) => typeof item.description === "string"));
});

test("the built executable works from an isolated consumer with no sibling registry", () => {
  const { scratch, consumer } = makeConsumer("isolated");
  const copiedEntry = path.join(scratch, "app", "cli", "index.mjs");
  fs.mkdirSync(path.dirname(copiedEntry), { recursive: true });
  fs.copyFileSync(distEntry, copiedEntry);

  assert.equal(fs.existsSync(path.join(scratch, "app", "registry")), false);
  assert.equal(fs.existsSync(path.join(consumer, "packages")), false);

  const init = runCli(["init", "--yes"], { cwd: consumer, entry: copiedEntry });
  assert.equal(init.status, 0, init.stderr);

  const result = runCli(["list", "--json"], { cwd: consumer, entry: copiedEntry });
  assert.equal(result.status, 0, result.stderr);
  const parsed = JSON.parse(result.stdout);
  assert.deepEqual(
    parsed.items.map((item) => item.name),
    readRegistryNames(),
  );

  const add = runCli(["add", "button"], { cwd: consumer, entry: copiedEntry });
  assert.equal(add.status, 0, `${add.stdout}\n${add.stderr}`);
  assert.ok(fs.existsSync(path.join(consumer, "src", "components", "ui", "button", "button.tsx")));
});

test("init writes usalyt-theme.css and imports it in the consumer Tailwind CSS entry", () => {
  const { consumer } = makeConsumer("init-theme");
  const cssPath = path.join(consumer, "src", "index.css");
  fs.mkdirSync(path.dirname(cssPath), { recursive: true });
  fs.writeFileSync(cssPath, '@import "tailwindcss";\n');

  const init = runInit(consumer);
  assert.match(init.stdout, /usalyt-theme\.css/);

  const themePath = path.join(consumer, "src", "usalyt-theme.css");
  assert.ok(fs.existsSync(themePath), "usalyt-theme.css was not written");
  assert.match(fs.readFileSync(themePath, "utf8"), /--color-primary/);
  assert.match(fs.readFileSync(cssPath, "utf8"), /@import "\.\/usalyt-theme\.css";/);
});

test("add skips already-installed transitive registry dependencies without overwriting user edits", () => {
  const { consumer } = makeConsumer("skip-transitive");
  runInit(consumer);

  const first = runCli(["add", "button"], { cwd: consumer });
  assert.equal(first.status, 0, `${first.stdout}\n${first.stderr}`);

  const buttonPath = path.join(consumer, "src", "components", "ui", "button", "button.tsx");
  const utilsPath = path.join(consumer, "src", "lib", "utils.ts");
  fs.appendFileSync(buttonPath, "// custom user tweak\n");
  fs.appendFileSync(utilsPath, "// custom utils tweak\n");
  const buttonHash = sha256(buttonPath);
  const utilsHash = sha256(utilsPath);

  const second = runCli(["add", "auth-form", "--yes"], { cwd: consumer });
  assert.equal(second.status, 0, `${second.stdout}\n${second.stderr}`);
  assert.match(second.stdout, /Skipped/i);
  assert.ok(
    fs.existsSync(path.join(consumer, "src", "components", "ui", "auth-form", "auth-form.tsx")),
  );
  assert.equal(sha256(buttonPath), buttonHash, "existing transitive button was modified");
  assert.equal(sha256(utilsPath), utilsHash, "existing transitive utils was modified");
});

test("add detects package manager, filters installed npm deps, uses tsconfig path aliases, and respects rsc: false", () => {
  const { consumer } = makeConsumer("tsconfig-pm");
  fs.writeFileSync(path.join(consumer, "package-lock.json"), "{}\n");
  fs.writeFileSync(
    path.join(consumer, "package.json"),
    JSON.stringify({
      name: "demo",
      dependencies: { clsx: "^2.1.1", "tailwind-merge": "^3.0.2" },
    }),
  );
  fs.writeFileSync(
    path.join(consumer, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        baseUrl: ".",
        paths: { "@/*": ["./src/*"] },
      },
    }),
  );

  runInit(consumer);
  const configPath = path.join(consumer, "usalyt.json");
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  assert.equal(config.aliases.components, "@/components/ui");
  assert.equal(config.aliases.utils, "@/lib/utils");
  config.rsc = false;
  fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);

  const add = runCli(["add", "auth-form"], { cwd: consumer });
  assert.equal(add.status, 0, `${add.stdout}\n${add.stderr}`);
  assert.match(add.stdout, /npm install /);
  assert.doesNotMatch(add.stdout, /\bclsx\b/);
  assert.doesNotMatch(add.stdout, /\btailwind-merge\b/);

  const authFormPath = path.join(consumer, "src", "components", "ui", "auth-form", "auth-form.tsx");
  const authForm = fs.readFileSync(authFormPath, "utf8");
  assert.doesNotMatch(authForm, /^"use client";/);
  assert.match(authForm, /from "@\/components\/ui\/button"/);
  assert.match(authForm, /from "@\/lib\/utils"/);
});

test("diff reports up-to-date and modified local components", () => {
  const { consumer } = makeConsumer("diff");
  runInit(consumer);
  runCli(["add", "button"], { cwd: consumer });

  const clean = runCli(["diff", "button"], { cwd: consumer });
  assert.equal(clean.status, 0, clean.stderr);
  assert.match(clean.stdout, /up to date/i);

  const buttonPath = path.join(consumer, "src", "components", "ui", "button", "button.tsx");
  fs.appendFileSync(buttonPath, "// local tweak\n");

  const dirty = runCli(["diff", "button"], { cwd: consumer });
  assert.equal(dirty.status, 0, dirty.stderr);
  assert.match(dirty.stdout, /modified/i);
  assert.match(dirty.stdout, /local tweak/);
});

test("init --preset writes calibrated theme preset overrides and persists theme metadata", () => {
  const { consumer } = makeConsumer("init-preset");
  const init = runCli(["init", "--yes", "--preset", "console-dense"], { cwd: consumer });
  assert.equal(init.status, 0, `${init.stdout}\n${init.stderr}`);

  const config = JSON.parse(fs.readFileSync(path.join(consumer, "usalyt.json"), "utf8"));
  assert.equal(config.theme.preset, "console-dense");
  assert.equal(config.theme.base, "slate");
  assert.equal(config.theme.accent, "cobalt");
  assert.equal(config.theme.density, "compact");

  const themeCss = fs.readFileSync(
    path.join(consumer, "src", "styles", "usalyt-theme.css"),
    "utf8",
  );
  assert.match(themeCss, /Usalyt Theme Preset: console-dense/);
  assert.match(themeCss, /--spacing:\s*0\.225rem;/);
  assert.match(themeCss, /--radius:\s*4px;/);
});

test("theme list and theme apply update usalyt-theme.css idempotently without touching components", () => {
  const { consumer } = makeConsumer("theme-apply");
  runInit(consumer);

  const list = runCli(["theme", "list", "--json"], { cwd: consumer });
  assert.equal(list.status, 0, list.stderr);
  const parsed = JSON.parse(list.stdout);
  assert.ok(parsed.presets.some((p) => p.id === "linear"));
  assert.ok(parsed.presets.some((p) => p.id === "console-dense"));

  const applied = runCli(
    [
      "theme",
      "apply",
      "--base",
      "stone",
      "--accent",
      "emerald",
      "--radius",
      "lg",
      "--density",
      "comfortable",
    ],
    { cwd: consumer },
  );
  assert.equal(applied.status, 0, `${applied.stdout}\n${applied.stderr}`);

  const themePath = path.join(consumer, "src", "styles", "usalyt-theme.css");
  const firstCss = fs.readFileSync(themePath, "utf8");
  assert.match(firstCss, /--spacing:\s*0\.275rem;/);
  assert.match(firstCss, /--radius:\s*12px;/);
  assert.match(firstCss, /--color-primary:\s*#15803d;/);

  // Re-applying with a URL preset replaces the prior marker block cleanly (no duplicates).
  const reapplied = runCli(
    [
      "theme",
      "apply",
      "--preset",
      "https://usalyt.dev/themes?base=zinc&accent=%237c3aed&radius=none&density=compact",
    ],
    { cwd: consumer },
  );
  assert.equal(reapplied.status, 0, `${reapplied.stdout}\n${reapplied.stderr}`);
  const secondCss = fs.readFileSync(themePath, "utf8");
  assert.equal((secondCss.match(/usalyt:theme-preset:start/g) ?? []).length, 1);
  assert.match(secondCss, /--color-primary:\s*#7c3aed;/);
  assert.match(secondCss, /--radius:\s*0px;/);

  const invalid = runCli(["theme", "apply", "--preset", "not-a-real-preset"], { cwd: consumer });
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /Unknown theme preset/);
});
