import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const cliRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distEntry = path.join(cliRoot, "dist", "index.mjs");
const registryRoot = path.resolve(cliRoot, "..", "registry");

function makeWorkspace(t, label) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `usalyt-cli-s3-${label}-`));
  t.after(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return dir;
}

function runCli(args, { cwd, entry = distEntry, env = {} } = {}) {
  return spawnSync(process.execPath, [entry, ...args], {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      NO_COLOR: "1",
      FORCE_COLOR: "0",
      CI: "1",
      TERM: "dumb",
      ...env,
    },
  });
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

test("S3-theme: theme list exposes nothing preset and help text includes graphite/nothing/signal-orange/nothing-red", (t) => {
  const cwd = makeWorkspace(t, "theme-help");

  const list = runCli(["theme", "list", "--json"], { cwd });
  assert.equal(list.status, 0, list.stderr);
  const parsed = JSON.parse(list.stdout);
  const nothingPreset = parsed.presets.find((p) => p.id === "nothing");
  assert.ok(nothingPreset, "expected nothing preset in theme list --json");
  assert.equal(nothingPreset.config.base, "nothing");
  assert.equal(nothingPreset.config.accent, "nothing-red");
  assert.equal(nothingPreset.config.displayFont, "doto");
  assert.equal(nothingPreset.config.borderStyle, "stark");
  assert.equal(nothingPreset.config.surfacePattern, "dots");
  assert.equal(nothingPreset.config.motion, "crisp");

  const initHelp = runCli(["init", "--help"], { cwd });
  assert.equal(initHelp.status, 0, initHelp.stderr);
  assert.match(initHelp.stdout, /graphite/);
  assert.match(initHelp.stdout, /nothing/);
  assert.match(initHelp.stdout, /signal-orange/);
  assert.match(initHelp.stdout, /nothing-red/);
  assert.match(initHelp.stdout, /--display-font/);
  assert.match(initHelp.stdout, /--border-style/);
  assert.match(initHelp.stdout, /--surface-pattern/);
  assert.match(initHelp.stdout, /--motion/);

  const applyHelp = runCli(["theme", "apply", "--help"], { cwd });
  assert.equal(applyHelp.status, 0, applyHelp.stderr);
  assert.match(applyHelp.stdout, /graphite/);
  assert.match(applyHelp.stdout, /nothing/);
  assert.match(applyHelp.stdout, /signal-orange/);
  assert.match(applyHelp.stdout, /nothing-red/);
  assert.match(applyHelp.stdout, /--from-url/);
  assert.match(applyHelp.stdout, /--display-font/);
  assert.match(applyHelp.stdout, /--border-style/);
  assert.match(applyHelp.stdout, /--surface-pattern/);
  assert.match(applyHelp.stdout, /--motion/);
});

test("S3-theme: init --preset nothing and theme apply support new axes and --from-url with validation", (t) => {
  const cwd = makeWorkspace(t, "theme-axes");

  const init = runCli(["init", "--yes", "--preset", "nothing"], { cwd });
  assert.equal(init.status, 0, `${init.stdout}\n${init.stderr}`);

  const config = JSON.parse(fs.readFileSync(path.join(cwd, "usalyt.json"), "utf8"));
  assert.equal(config.$schema, "https://usalyt.dev/schema/usalyt.json");
  assert.equal(config.theme.preset, "nothing");
  assert.equal(config.theme.base, "nothing");
  assert.equal(config.theme.accent, "nothing-red");
  assert.equal(config.theme.displayFont, "doto");
  assert.equal(config.theme.borderStyle, "stark");
  assert.equal(config.theme.surfacePattern, "dots");
  assert.equal(config.theme.motion, "crisp");

  const themePath = path.join(cwd, "src", "styles", "usalyt-theme.css");
  const css = fs.readFileSync(themePath, "utf8");
  assert.match(css, /--color-background:\s*#000000;/);
  assert.match(css, /--color-primary:\s*#ff3030;/);
  assert.match(css, /--font-display-dot:/);
  assert.match(css, /--usalyt-border-style:\s*stark;/);
  assert.match(css, /--usalyt-surface-pattern:\s*dots;/);
  assert.match(css, /--duration-instant:\s*50ms;/);

  const axisApply = runCli(
    [
      "theme",
      "apply",
      "--display-font",
      "inherit",
      "--border-style",
      "crisp",
      "--surface-pattern",
      "grid",
      "--motion",
      "minimal",
    ],
    { cwd },
  );
  assert.equal(axisApply.status, 0, `${axisApply.stdout}\n${axisApply.stderr}`);
  const afterAxisConfig = JSON.parse(fs.readFileSync(path.join(cwd, "usalyt.json"), "utf8"));
  assert.equal(afterAxisConfig.theme.displayFont, undefined);
  assert.equal(afterAxisConfig.theme.borderStyle, "crisp");
  assert.equal(afterAxisConfig.theme.surfacePattern, "grid");
  assert.equal(afterAxisConfig.theme.motion, "minimal");

  const fromUrl = runCli(
    [
      "theme",
      "apply",
      "--from-url",
      "https://usalyt.dev/themes?base=nothing&accent=nothing-red&displayFont=doto&borderStyle=stark&surfacePattern=hatch&motion=none&mode=dark#studio",
    ],
    { cwd },
  );
  assert.equal(fromUrl.status, 0, `${fromUrl.stdout}\n${fromUrl.stderr}`);
  const afterUrlCss = fs.readFileSync(themePath, "utf8");
  assert.match(afterUrlCss, /--usalyt-surface-pattern:\s*hatch;/);
  assert.match(afterUrlCss, /--duration-instant:\s*0ms;/);
  assert.equal((afterUrlCss.match(/usalyt:theme-preset:start/g) ?? []).length, 1);

  const beforeBad = fs.readFileSync(themePath, "utf8");
  for (const badUrl of [
    "javascript:alert(1)?base=nothing",
    "file:///etc/passwd?base=nothing",
    "https://usalyt.dev/themes",
    "https://usalyt.dev/themes?foo=bar",
    "https://usalyt.dev/themes?base=invalid-base",
    "https://usalyt.dev/themes?motion=hyper",
  ]) {
    const res = runCli(["theme", "apply", "--from-url", badUrl], { cwd });
    assert.notEqual(res.status, 0, `expected --from-url ${badUrl} to fail`);
  }
  assert.equal(fs.readFileSync(themePath, "utf8"), beforeBad);

  const badAxis = runCli(["theme", "apply", "--motion", "warp-speed"], { cwd });
  assert.notEqual(badAxis.status, 0);
  assert.match(badAxis.stderr, /--motion/);
});

test("S3-init: init copies lib/utils.ts, skips existing utils without --overwrite, and enforces containment", (t) => {
  const cwd = makeWorkspace(t, "init-utils");

  const init = runCli(["init", "--yes"], { cwd });
  assert.equal(init.status, 0, `${init.stdout}\n${init.stderr}`);

  const utilsPath = path.join(cwd, "src", "lib", "utils.ts");
  assert.ok(fs.existsSync(utilsPath), "init did not create src/lib/utils.ts");
  assert.match(fs.readFileSync(utilsPath, "utf8"), /export function cn\(/);

  // Existing utils.ts should be skipped silently on init when absent usalyt.json
  const cwdExisting = makeWorkspace(t, "init-utils-existing");
  const existingUtils = path.join(cwdExisting, "src", "lib", "utils.ts");
  fs.mkdirSync(path.dirname(existingUtils), { recursive: true });
  fs.writeFileSync(existingUtils, "// custom cn implementation\n");
  const initExisting = runCli(["init", "--yes"], { cwd: cwdExisting });
  assert.equal(initExisting.status, 0, `${initExisting.stdout}\n${initExisting.stderr}`);
  assert.equal(fs.readFileSync(existingUtils, "utf8"), "// custom cn implementation\n");

  // With --overwrite, existing utils.ts IS replaced
  const initOverwrite = runCli(["init", "--yes", "--overwrite"], { cwd: cwdExisting });
  assert.equal(initOverwrite.status, 0, `${initOverwrite.stdout}\n${initOverwrite.stderr}`);
  assert.match(fs.readFileSync(existingUtils, "utf8"), /export function cn\(/);

  // Symlink containment on utils destination during init
  const cwdSymlink = makeWorkspace(t, "init-utils-symlink");
  const outsideDir = makeWorkspace(t, "init-utils-outside");
  const outsideFile = path.join(outsideDir, "secret.ts");
  fs.writeFileSync(outsideFile, "// untouched outside\n");
  fs.mkdirSync(path.join(cwdSymlink, "src", "lib"), { recursive: true });
  fs.symlinkSync(outsideFile, path.join(cwdSymlink, "src", "lib", "utils.ts"));

  const initSymlink = runCli(["init", "--yes"], { cwd: cwdSymlink });
  assert.notEqual(initSymlink.status, 0, "expected symlink escape to be rejected");
  assert.match(initSymlink.stderr, /outside|symbolic link/i);
  assert.equal(fs.readFileSync(outsideFile, "utf8"), "// untouched outside\n");
});

test("S3-init: auto-detects framework, rsc default, CSS entry, and supports --cwd", (t) => {
  const callerCwd = makeWorkspace(t, "init-caller");

  // next-app
  const nextApp = makeWorkspace(t, "fw-next-app");
  fs.writeFileSync(
    path.join(nextApp, "package.json"),
    JSON.stringify({ dependencies: { next: "16.0.0", react: "19.0.0" } }),
  );
  fs.mkdirSync(path.join(nextApp, "app"), { recursive: true });
  let res = runCli(["init", "--yes", "--cwd", nextApp], { cwd: callerCwd });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);
  let cfg = JSON.parse(fs.readFileSync(path.join(nextApp, "usalyt.json"), "utf8"));
  assert.equal(cfg.rsc, true);
  assert.equal(cfg.tailwind.css, "app/globals.css");
  assert.equal(fs.existsSync(path.join(callerCwd, "usalyt.json")), false);

  // next-pages
  const nextPages = makeWorkspace(t, "fw-next-pages");
  fs.writeFileSync(
    path.join(nextPages, "package.json"),
    JSON.stringify({ dependencies: { next: "16.0.0", react: "19.0.0" } }),
  );
  fs.mkdirSync(path.join(nextPages, "pages"), { recursive: true });
  res = runCli(["init", "--yes"], { cwd: nextPages });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);
  cfg = JSON.parse(fs.readFileSync(path.join(nextPages, "usalyt.json"), "utf8"));
  assert.equal(cfg.rsc, false);
  assert.equal(cfg.tailwind.css, "styles/globals.css");

  // vite
  const viteDir = makeWorkspace(t, "fw-vite");
  fs.writeFileSync(path.join(viteDir, "vite.config.ts"), "export default {};\n");
  res = runCli(["init", "--yes"], { cwd: viteDir });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);
  cfg = JSON.parse(fs.readFileSync(path.join(viteDir, "usalyt.json"), "utf8"));
  assert.equal(cfg.rsc, false);
  assert.equal(cfg.tailwind.css, "src/index.css");

  // astro
  const astroDir = makeWorkspace(t, "fw-astro");
  fs.writeFileSync(path.join(astroDir, "astro.config.mjs"), "export default {};\n");
  res = runCli(["init", "--yes"], { cwd: astroDir });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);
  cfg = JSON.parse(fs.readFileSync(path.join(astroDir, "usalyt.json"), "utf8"));
  assert.equal(cfg.rsc, false);
  assert.equal(cfg.tailwind.css, "src/styles/global.css");

  // remix (even with vite.config.ts present)
  const remixDir = makeWorkspace(t, "fw-remix");
  fs.writeFileSync(
    path.join(remixDir, "package.json"),
    JSON.stringify({ dependencies: { "@remix-run/react": "^2.15.0" } }),
  );
  fs.writeFileSync(path.join(remixDir, "vite.config.ts"), "export default {};\n");
  fs.mkdirSync(path.join(remixDir, "app"), { recursive: true });
  res = runCli(["init", "--yes"], { cwd: remixDir });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);
  cfg = JSON.parse(fs.readFileSync(path.join(remixDir, "usalyt.json"), "utf8"));
  assert.equal(cfg.rsc, false);
  assert.equal(cfg.tailwind.css, "app/tailwind.css");

  // unknown stays rsc: true for backward compatibility
  const unknownDir = makeWorkspace(t, "fw-unknown");
  res = runCli(["init", "--yes"], { cwd: unknownDir });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);
  cfg = JSON.parse(fs.readFileSync(path.join(unknownDir, "usalyt.json"), "utf8"));
  assert.equal(cfg.rsc, true);
  assert.equal(cfg.tailwind.css, "src/styles/globals.css");
});

test("S3-add: supports --dry-run, --cwd, containment, and multiple registry:lib/registry:style items", (t) => {
  const caller = makeWorkspace(t, "add-caller");
  const target = makeWorkspace(t, "add-target");

  const init = runCli(["init", "--yes", "--cwd", target], { cwd: caller });
  assert.equal(init.status, 0, `${init.stdout}\n${init.stderr}`);

  const beforeDryRun = listFiles(target);
  const dryRun = runCli(["add", "button", "--dry-run", "--cwd", target], { cwd: caller });
  assert.equal(dryRun.status, 0, `${dryRun.stdout}\n${dryRun.stderr}`);
  assert.match(dryRun.stdout, /dry run/i);
  assert.match(dryRun.stdout, /src\/components\/ui\/button\/button\.tsx/);
  assert.match(dryRun.stdout, /pnpm add /);
  assert.match(dryRun.stdout, /@base-ui\/react@\^/);
  assert.deepEqual(listFiles(target), beforeDryRun, "--dry-run must not modify disk");

  // Real add with --cwd
  const realAdd = runCli(["add", "button", "motion", "motion-utils", "--cwd", target], {
    cwd: caller,
  });
  assert.equal(realAdd.status, 0, `${realAdd.stdout}\n${realAdd.stderr}`);
  assert.ok(fs.existsSync(path.join(target, "src", "components", "ui", "button", "button.tsx")));
  assert.ok(fs.existsSync(path.join(target, "src", "styles", "usalyt-motion.css")));
  assert.ok(fs.existsSync(path.join(target, "src", "lib", "motion-utils.ts")));
  assert.equal(listFiles(caller).length, 0);

  // Dry run still catches conflicts without --overwrite
  const dryConflict = runCli(["add", "button", "--dry-run", "--cwd", target], { cwd: caller });
  assert.notEqual(dryConflict.status, 0);
  assert.match(dryConflict.stderr, /--overwrite/);

  // Escaping alias in --cwd target is rejected
  const configPath = path.join(target, "usalyt.json");
  const cfg = JSON.parse(fs.readFileSync(configPath, "utf8"));
  cfg.aliases.components = "../../escaped-dir";
  fs.writeFileSync(configPath, `${JSON.stringify(cfg, null, 2)}\n`);
  const escapeRes = runCli(["add", "badge", "--cwd", target], { cwd: caller });
  assert.notEqual(escapeRes.status, 0);
  assert.match(escapeRes.stderr, /outside the consumer root/i);
});

test("S3-add: honors devDependencies and dependencyVersions for printing and --install --yes", (t) => {
  const harness = makeWorkspace(t, "add-devdeps");
  const binDir = path.join(harness, "bin");
  const nmDir = path.join(harness, "node_modules");
  const regDir = path.join(nmDir, "@usalyt", "registry");
  const fakePmDir = path.join(harness, "fake-pm");
  const consumer = path.join(harness, "consumer");
  const logFile = path.join(harness, "pm-calls.log");

  fs.mkdirSync(binDir, { recursive: true });
  fs.mkdirSync(regDir, { recursive: true });
  fs.mkdirSync(fakePmDir, { recursive: true });
  fs.mkdirSync(consumer, { recursive: true });

  const copiedEntry = path.join(binDir, "index.mjs");
  fs.copyFileSync(distEntry, copiedEntry);
  fs.symlinkSync(path.join(cliRoot, "node_modules", "citty"), path.join(nmDir, "citty"));
  fs.symlinkSync(path.join(cliRoot, "node_modules", "picocolors"), path.join(nmDir, "picocolors"));
  fs.copyFileSync(path.join(registryRoot, "package.json"), path.join(regDir, "package.json"));
  fs.symlinkSync(path.join(registryRoot, "dist"), path.join(regDir, "dist"));

  const fixtureRegistry = {
    name: "usalyt",
    version: "0.0.2",
    items: [
      {
        name: "utils",
        type: "registry:lib",
        title: "Utils",
        description: "cn helper",
        license: "MIT",
        dependencies: ["clsx"],
        devDependencies: [],
        registryDependencies: [],
        dependencyVersions: { clsx: "^2.1.1" },
        files: [
          { path: "lib/utils.ts", type: "registry:lib", content: "export const cn = () => '';\n" },
        ],
      },
      {
        name: "theme",
        type: "registry:style",
        title: "Theme",
        description: "Theme tokens",
        license: "MIT",
        dependencies: [],
        devDependencies: [],
        registryDependencies: [],
        dependencyVersions: {},
        files: [{ path: "styles/theme.css", type: "registry:style", content: ":root {}\n" }],
      },
      {
        name: "telemetry-card",
        type: "registry:ui",
        title: "Telemetry Card",
        description: "Card with dev dependencies",
        license: "MIT",
        dependencies: ["@base-ui/react"],
        devDependencies: ["@types/node", "tailwindcss"],
        registryDependencies: ["utils"],
        dependencyVersions: {
          "@base-ui/react": "^1.6.0",
          "@types/node": "^22.0.0",
          tailwindcss: "^4.0.0",
        },
        files: [
          {
            path: "components/telemetry-card/telemetry-card.tsx",
            type: "registry:ui",
            content:
              'import { cn } from "../../lib/utils";\nexport const TelemetryCard = () => cn();\n',
          },
        ],
      },
    ],
  };
  fs.writeFileSync(path.join(regDir, "registry.json"), JSON.stringify(fixtureRegistry, null, 2));

  // Fake pnpm binary recording argv
  const fakePnpm = path.join(fakePmDir, "pnpm");
  fs.writeFileSync(
    fakePnpm,
    `#!/usr/bin/env node\nconst fs = require("node:fs");\nfs.appendFileSync(${JSON.stringify(logFile)}, JSON.stringify(process.argv.slice(2)) + "\\n");\n`,
    { mode: 0o755 },
  );

  // Consumer already has tailwindcss installed; should filter it out of devDependencies
  fs.writeFileSync(
    path.join(consumer, "package.json"),
    JSON.stringify({ name: "demo", devDependencies: { tailwindcss: "^4.0.0" } }),
  );
  fs.writeFileSync(path.join(consumer, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");

  const init = runCli(["init", "--yes"], { cwd: consumer, entry: copiedEntry });
  assert.equal(init.status, 0, `${init.stdout}\n${init.stderr}`);

  // Dry run with --install --yes must NOT invoke pnpm
  const dry = runCli(["add", "telemetry-card", "--dry-run", "--install", "--yes"], {
    cwd: consumer,
    entry: copiedEntry,
    env: { PATH: `${fakePmDir}:${process.env.PATH}` },
  });
  assert.equal(dry.status, 0, `${dry.stdout}\n${dry.stderr}`);
  assert.match(dry.stdout, /pnpm add @base-ui\/react clsx/);
  assert.match(dry.stdout, /pnpm add -D @types\/node/);
  assert.doesNotMatch(dry.stdout, /\btailwindcss\b/);
  assert.match(dry.stdout, /@base-ui\/react@\^1\.6\.0/);
  assert.match(dry.stdout, /@types\/node@\^22\.0\.0/);
  assert.equal(fs.existsSync(logFile), false, "--dry-run must not run package manager");

  // Real --install --yes invokes pnpm with versioned specs for both runtime and dev dependencies
  const installed = runCli(["add", "telemetry-card", "--install", "--yes"], {
    cwd: consumer,
    entry: copiedEntry,
    env: { PATH: `${fakePmDir}:${process.env.PATH}` },
  });
  assert.equal(installed.status, 0, `${installed.stdout}\n${installed.stderr}`);
  const calls = fs
    .readFileSync(logFile, "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  assert.deepEqual(calls, [
    ["add", "@base-ui/react@^1.6.0", "clsx@^2.1.1"],
    ["add", "-D", "@types/node@^22.0.0"],
  ]);
});

test("S3-diff: unified LCS diff handles line insertions without cascade, plus --full, --exit-code, --json, --cwd", (t) => {
  const caller = makeWorkspace(t, "diff-caller");
  const cwd = makeWorkspace(t, "diff-target");

  const init = runCli(["init", "--yes", "--preset", "nothing"], { cwd });
  assert.equal(init.status, 0, init.stderr);
  const add = runCli(["add", "button"], { cwd });
  assert.equal(add.status, 0, add.stderr);

  // Full repo diff with no args works cleanly right after init --preset nothing + add button
  const allClean = runCli(["diff", "--exit-code", "--cwd", cwd], { cwd: caller });
  assert.equal(allClean.status, 0, `${allClean.stdout}\n${allClean.stderr}`);

  // Insert 1 line near the top — LCS diff should NOT mark every subsequent line as changed
  const buttonPath = path.join(cwd, "src", "components", "ui", "button", "button.tsx");
  const original = fs.readFileSync(buttonPath, "utf8");
  fs.writeFileSync(buttonPath, `// inserted header comment\n${original}`);

  const dirtyDefault = runCli(["diff", "button", "--cwd", cwd], { cwd: caller });
  assert.equal(dirtyDefault.status, 0, "default diff without --exit-code stays exit 0");
  assert.match(dirtyDefault.stdout, /@@ -\d+,\d+ \+\d+,\d+ @@/);
  assert.match(dirtyDefault.stdout, /-\/\/ inserted header comment/);
  // Verify no cascading false deletions of later lines
  const deletionLines = dirtyDefault.stdout.split("\n").filter((line) => /^\s*-(?!-)/.test(line));
  assert.equal(
    deletionLines.length,
    1,
    `expected exactly 1 deleted line, got:\n${dirtyDefault.stdout}`,
  );

  const dirtyExit = runCli(["diff", "button", "--exit-code", "--cwd", cwd], { cwd: caller });
  assert.equal(dirtyExit.status, 1, "--exit-code must exit 1 on modified file");

  const missingExit = runCli(["diff", "card", "--exit-code", "--cwd", cwd], { cwd: caller });
  assert.equal(
    missingExit.status,
    1,
    "--exit-code must exit 1 on explicitly requested missing file",
  );

  const jsonDiff = runCli(["diff", "button", "--json", "--exit-code", "--cwd", cwd], {
    cwd: caller,
  });
  assert.equal(jsonDiff.status, 1);
  const payload = JSON.parse(jsonDiff.stdout);
  assert.equal(payload.changed, 1);
  assert.equal(payload.modified, 1);
  const btnEntry = payload.files.find((f) => f.path.endsWith("button.tsx"));
  assert.ok(btnEntry);
  assert.equal(btnEntry.status, "modified");
  assert.equal(btnEntry.deletions, 1);
  assert.equal(btnEntry.additions, 0);
  assert.ok(Array.isArray(btnEntry.hunks) && btnEntry.hunks.length === 1);
  assert.match(btnEntry.hunks[0].header, /^@@ -\d+,\d+ \+\d+,\d+ @@$/);

  // Add >50 local lines so default truncates and --full prints all of them
  const manyLines = Array.from({ length: 55 }, (_, i) => `// extra-line-${i + 1}`).join("\n");
  fs.writeFileSync(buttonPath, `${original}\n${manyLines}\n`);

  const truncated = runCli(["diff", "button", "--cwd", cwd], { cwd: caller });
  assert.equal(truncated.status, 0);
  assert.match(truncated.stdout, /more diff lines/i);
  assert.doesNotMatch(truncated.stdout, /extra-line-55/);

  const full = runCli(["diff", "button", "--full", "--cwd", cwd], { cwd: caller });
  assert.equal(full.status, 0);
  assert.doesNotMatch(full.stdout, /more diff lines/i);
  assert.match(full.stdout, /extra-line-55/);
});

test("S3-mcp: mcp init writes and merges all 5 client configs, supports --dry-run/--cwd, and blocks symlink escapes", (t) => {
  const caller = makeWorkspace(t, "mcp-caller");
  const cwd = makeWorkspace(t, "mcp-target");

  // Default client (claude)
  const claude = runCli(["mcp", "init", "--yes", "--cwd", cwd], { cwd: caller });
  assert.equal(claude.status, 0, `${claude.stdout}\n${claude.stderr}`);
  const claudeJson = JSON.parse(fs.readFileSync(path.join(cwd, ".mcp.json"), "utf8"));
  assert.deepEqual(claudeJson.mcpServers.usalyt, {
    command: "npx",
    args: ["-y", "@usalyt/mcp-server"],
  });

  // Cursor merge preserves existing servers
  const cursorPath = path.join(cwd, ".cursor", "mcp.json");
  fs.mkdirSync(path.dirname(cursorPath), { recursive: true });
  fs.writeFileSync(
    cursorPath,
    JSON.stringify(
      { mcpServers: { other: { command: "echo", args: ["hi"] } }, customKey: true },
      null,
      2,
    ),
  );
  const cursor = runCli(["mcp", "init", "--client", "cursor", "--yes", "--cwd", cwd], {
    cwd: caller,
  });
  assert.equal(cursor.status, 0, `${cursor.stdout}\n${cursor.stderr}`);
  const cursorJson = JSON.parse(fs.readFileSync(cursorPath, "utf8"));
  assert.equal(cursorJson.customKey, true);
  assert.deepEqual(cursorJson.mcpServers.other, { command: "echo", args: ["hi"] });
  assert.deepEqual(cursorJson.mcpServers.usalyt, {
    command: "npx",
    args: ["-y", "@usalyt/mcp-server"],
  });

  // VS Code uses "servers"
  const vscode = runCli(["mcp", "init", "--client", "vscode", "--yes", "--cwd", cwd], {
    cwd: caller,
  });
  assert.equal(vscode.status, 0, `${vscode.stdout}\n${vscode.stderr}`);
  const vscodeJson = JSON.parse(fs.readFileSync(path.join(cwd, ".vscode", "mcp.json"), "utf8"));
  assert.deepEqual(vscodeJson.servers.usalyt, {
    type: "stdio",
    command: "npx",
    args: ["-y", "@usalyt/mcp-server"],
  });

  // Zed uses "context_servers" and preserves existing settings
  const zedPath = path.join(cwd, ".zed", "settings.json");
  fs.mkdirSync(path.dirname(zedPath), { recursive: true });
  fs.writeFileSync(zedPath, JSON.stringify({ theme: "One Dark" }, null, 2));
  const zed = runCli(["mcp", "init", "--client", "zed", "--yes", "--cwd", cwd], { cwd: caller });
  assert.equal(zed.status, 0, `${zed.stdout}\n${zed.stderr}`);
  const zedJson = JSON.parse(fs.readFileSync(zedPath, "utf8"));
  assert.equal(zedJson.theme, "One Dark");
  assert.deepEqual(zedJson.context_servers.usalyt, {
    command: { path: "npx", args: ["-y", "@usalyt/mcp-server"] },
  });

  // Antigravity uses mcp_config.json
  const antigravity = runCli(["mcp", "init", "--client", "antigravity", "--yes", "--cwd", cwd], {
    cwd: caller,
  });
  assert.equal(antigravity.status, 0, `${antigravity.stdout}\n${antigravity.stderr}`);
  const agJson = JSON.parse(fs.readFileSync(path.join(cwd, "mcp_config.json"), "utf8"));
  assert.deepEqual(agJson.mcpServers.usalyt, {
    command: "npx",
    args: ["-y", "@usalyt/mcp-server"],
  });

  // --dry-run makes zero disk modifications
  const dryDir = makeWorkspace(t, "mcp-dry");
  const dry = runCli(["mcp", "init", "--client", "cursor", "--dry-run", "--yes"], { cwd: dryDir });
  assert.equal(dry.status, 0, `${dry.stdout}\n${dry.stderr}`);
  assert.match(dry.stdout, /@usalyt\/mcp-server/);
  assert.deepEqual(listFiles(dryDir), []);

  // Symlink escape refusal
  const symDir = makeWorkspace(t, "mcp-symlink");
  const outside = makeWorkspace(t, "mcp-outside");
  fs.symlinkSync(outside, path.join(symDir, ".cursor"));
  const escaped = runCli(["mcp", "init", "--client", "cursor", "--yes"], { cwd: symDir });
  assert.notEqual(escaped.status, 0, "expected escaping symlink to fail");
  assert.match(escaped.stderr, /outside|symbolic link/i);
  assert.equal(fs.existsSync(path.join(outside, "mcp.json")), false);

  // Invalid client
  const badClient = runCli(["mcp", "init", "--client", "notepad"], { cwd: dryDir });
  assert.notEqual(badClient.status, 0);
});

test("S3-search-view: search ranks matches with --type/--json and view shows metadata, transitive deps, and source", (t) => {
  const cwd = makeWorkspace(t, "search-view");

  const exact = runCli(["search", "button", "--json"], { cwd });
  assert.equal(exact.status, 0, exact.stderr);
  const exactJson = JSON.parse(exact.stdout);
  assert.ok(exactJson.count >= 1);
  assert.equal(exactJson.items[0].name, "button");

  const blocksOnly = runCli(["search", "--type", "registry:block", "--json"], { cwd });
  assert.equal(blocksOnly.status, 0, blocksOnly.stderr);
  const blocksJson = JSON.parse(blocksOnly.stdout);
  assert.ok(blocksJson.count >= 1);
  assert.ok(blocksJson.items.every((item) => item.type === "registry:block"));

  const byDep = runCli(["search", "zod", "--json"], { cwd });
  assert.equal(byDep.status, 0, byDep.stderr);
  const byDepJson = JSON.parse(byDep.stdout);
  assert.ok(byDepJson.items.some((item) => item.name === "auth-form"));

  const badType = runCli(["search", "button", "--type", "registry:invalid"], { cwd });
  assert.notEqual(badType.status, 0);

  const viewJsonRes = runCli(["view", "auth-form", "--json"], { cwd });
  assert.equal(viewJsonRes.status, 0, viewJsonRes.stderr);
  const viewData = JSON.parse(viewJsonRes.stdout);
  assert.equal(viewData.name, "auth-form");
  assert.equal(viewData.type, "registry:block");
  assert.ok(viewData.transitiveRegistryDependencies.includes("utils"));
  assert.ok(viewData.transitiveRegistryDependencies.includes("button"));
  assert.ok(viewData.files.length >= 1);
  assert.ok(typeof viewData.files[0].content === "string" && viewData.files[0].content.length > 0);

  const viewHuman = runCli(["view", "button"], { cwd });
  assert.equal(viewHuman.status, 0, viewHuman.stderr);
  assert.match(viewHuman.stdout, /Button/);
  assert.match(viewHuman.stdout, /button\.tsx/);
  assert.match(viewHuman.stdout, /usalyt add button/);

  const viewUnknown = runCli(["view", "does-not-exist"], { cwd });
  assert.notEqual(viewUnknown.status, 0);
  const viewMissingArg = runCli(["view"], { cwd });
  assert.notEqual(viewMissingArg.status, 0);
});

test("S3-doctor: doctor reports structured pass/warn/fail diagnostics across project health checks", (t) => {
  const caller = makeWorkspace(t, "doctor-caller");
  const cwd = makeWorkspace(t, "doctor-target");

  // Uninitialized workspace fails config check
  const uninit = runCli(["doctor", "--json", "--cwd", cwd], { cwd: caller });
  assert.equal(uninit.status, 1);
  const uninitData = JSON.parse(uninit.stdout);
  assert.equal(uninitData.ok, false);
  assert.equal(uninitData.checks.find((c) => c.id === "config").status, "fail");

  // Initialize + tailwind dep + MCP config + add button => all pass
  fs.writeFileSync(
    path.join(cwd, "package.json"),
    JSON.stringify({ name: "healthy", devDependencies: { tailwindcss: "^4.0.0" } }),
  );
  assert.equal(runCli(["init", "--yes", "--cwd", cwd], { cwd: caller }).status, 0);
  assert.equal(runCli(["add", "button", "--cwd", cwd], { cwd: caller }).status, 0);
  assert.equal(
    runCli(["mcp", "init", "--client", "claude", "--yes", "--cwd", cwd], { cwd: caller }).status,
    0,
  );

  const healthy = runCli(["doctor", "--json", "--cwd", cwd], { cwd: caller });
  assert.equal(healthy.status, 0, `${healthy.stdout}\n${healthy.stderr}`);
  const healthyData = JSON.parse(healthy.stdout);
  assert.equal(healthyData.ok, true);
  assert.equal(healthyData.summary.fail, 0);
  assert.equal(healthyData.summary.warn, 0);
  for (const id of ["config", "utils", "css", "tailwind", "drift", "mcp"]) {
    assert.equal(
      healthyData.checks.find((c) => c.id === id)?.status,
      "pass",
      `expected check "${id}" to pass: ${JSON.stringify(healthyData.checks)}`,
    );
  }

  // Introduce local drift and verify drift warning
  const buttonPath = path.join(cwd, "src", "components", "ui", "button", "button.tsx");
  fs.appendFileSync(buttonPath, "// local drift\n");
  const drifted = runCli(["doctor", "--json", "--cwd", cwd], { cwd: caller });
  assert.equal(drifted.status, 0);
  const driftedData = JSON.parse(drifted.stdout);
  const driftCheck = driftedData.checks.find((c) => c.id === "drift");
  assert.equal(driftCheck.status, "warn");
  assert.equal(driftCheck.details.drifted, 1);

  // Remove utils.ts => fails utils check and exits 1
  fs.unlinkSync(path.join(cwd, "src", "lib", "utils.ts"));
  const missingUtils = runCli(["doctor", "--json", "--cwd", cwd], { cwd: caller });
  assert.equal(missingUtils.status, 1);
  const missingUtilsData = JSON.parse(missingUtils.stdout);
  assert.equal(missingUtilsData.ok, false);
  assert.equal(missingUtilsData.checks.find((c) => c.id === "utils").status, "fail");

  // Human-readable output includes summary and check labels
  const humanDoctor = runCli(["doctor", "--cwd", cwd], { cwd: caller });
  assert.equal(humanDoctor.status, 1);
  assert.match(humanDoctor.stdout, /Usalyt Doctor/);
  assert.match(humanDoctor.stdout, /Summary:/);
});

test("S3-compat-security: legacy usalyt.json without $schema works cleanly and dangling symlinks are blocked", (t) => {
  const cwd = makeWorkspace(t, "legacy-cfg");
  fs.writeFileSync(
    path.join(cwd, "usalyt.json"),
    `${JSON.stringify(
      {
        style: "default",
        rsc: true,
        tsx: true,
        tailwind: { css: "src/styles/globals.css", baseColor: "neutral" },
        aliases: { components: "@/src/components/ui", utils: "@/src/lib/utils" },
      },
      null,
      2,
    )}\n`,
  );
  const addRes = runCli(["add", "button"], { cwd });
  assert.equal(addRes.status, 0, `${addRes.stdout}\n${addRes.stderr}`);
  const diffRes = runCli(["diff", "button", "--exit-code"], { cwd });
  assert.equal(diffRes.status, 0, `${diffRes.stdout}\n${diffRes.stderr}`);
  const themeRes = runCli(["theme", "apply", "--preset", "nothing"], { cwd });
  assert.equal(themeRes.status, 0, `${themeRes.stdout}\n${themeRes.stderr}`);
  const doctorRes = runCli(["doctor", "--json"], { cwd });
  assert.equal(doctorRes.status, 0, `${doctorRes.stdout}\n${doctorRes.stderr}`);
  assert.equal(JSON.parse(doctorRes.stdout).checks.find((c) => c.id === "config").status, "pass");

  // Dangling symlink escape in mcp init and init
  const danglingMcp = makeWorkspace(t, "dangling-mcp");
  const outsideBase = makeWorkspace(t, "dangling-outside");
  const danglingTarget = path.join(outsideBase, "nonexistent-dir");
  fs.symlinkSync(danglingTarget, path.join(danglingMcp, ".cursor"));
  const mcpEscape = runCli(["mcp", "init", "--client", "cursor", "--yes"], { cwd: danglingMcp });
  assert.notEqual(mcpEscape.status, 0);
  assert.match(mcpEscape.stderr, /symbolic link|outside/i);
  assert.equal(fs.existsSync(danglingTarget), false);

  const danglingInit = makeWorkspace(t, "dangling-init");
  fs.mkdirSync(path.join(danglingInit, "src", "lib"), { recursive: true });
  const danglingFileTarget = path.join(outsideBase, "nonexistent-utils.ts");
  fs.symlinkSync(danglingFileTarget, path.join(danglingInit, "src", "lib", "utils.ts"));
  const initEscape = runCli(["init", "--yes"], { cwd: danglingInit });
  assert.notEqual(initEscape.status, 0);
  assert.match(initEscape.stderr, /symbolic link|outside/i);
  assert.equal(fs.existsSync(danglingFileTarget), false);
  assert.equal(fs.existsSync(path.join(danglingInit, "usalyt.json")), false);
});

test("S3-B1: theme flags and --from-url reject Object.prototype keys with zero disk mutation", (t) => {
  const cwd = makeWorkspace(t, "proto-theme");
  const init = runCli(["init", "--yes"], { cwd });
  assert.equal(init.status, 0, init.stderr);

  const configPath = path.join(cwd, "usalyt.json");
  const themePath = path.join(cwd, "src", "styles", "usalyt-theme.css");
  const configBefore = fs.readFileSync(configPath, "utf8");
  const themeBefore = fs.readFileSync(themePath, "utf8");

  for (const args of [
    ["theme", "apply", "--base", "constructor"],
    ["theme", "apply", "--accent", "toString"],
    ["theme", "apply", "--radius", "valueOf"],
    ["theme", "apply", "--motion", "__proto__"],
    ["theme", "apply", "--from-url", "https://usalyt.dev/themes?base=__proto__&motion=constructor"],
    ["theme", "apply", "--from-url", "https://usalyt.dev/themes?accent=toString"],
  ]) {
    const res = runCli(args, { cwd });
    assert.notEqual(res.status, 0, `expected failure for ${args.join(" ")}`);
  }

  assert.equal(fs.readFileSync(configPath, "utf8"), configBefore);
  assert.equal(fs.readFileSync(themePath, "utf8"), themeBefore);

  // Also reject on fresh init without creating files
  const freshDir = makeWorkspace(t, "proto-init");
  const badInit = runCli(["init", "--yes", "--base", "constructor"], { cwd: freshDir });
  assert.notEqual(badInit.status, 0);
  assert.deepEqual(listFiles(freshDir), []);
});

test("S3-B2: theme apply aborts atomically on escaping usalyt.json symlink and doctor ignores escaping MCP symlinks", (t) => {
  // 1. Escaping symlink on usalyt.json must abort theme apply BEFORE touching usalyt-theme.css
  const cwd = makeWorkspace(t, "theme-symlink");
  const outside = makeWorkspace(t, "theme-symlink-outside");
  const outsideConfig = path.join(outside, "usalyt.json");
  const initialConfig = `${JSON.stringify(
    {
      style: "default",
      rsc: true,
      tsx: true,
      tailwind: { css: "src/styles/globals.css", baseColor: "neutral" },
      aliases: { components: "@/src/components/ui", utils: "@/src/lib/utils" },
    },
    null,
    2,
  )}\n`;
  fs.writeFileSync(outsideConfig, initialConfig);
  fs.symlinkSync(outsideConfig, path.join(cwd, "usalyt.json"));

  const themeCssPath = path.join(cwd, "src", "styles", "usalyt-theme.css");
  const globalsCssPath = path.join(cwd, "src", "styles", "globals.css");
  fs.mkdirSync(path.dirname(themeCssPath), { recursive: true });
  fs.writeFileSync(themeCssPath, "/* original theme */\n");
  fs.writeFileSync(globalsCssPath, '@import "tailwindcss";\n@import "./usalyt-theme.css";\n');

  const applyRes = runCli(["theme", "apply", "--preset", "nothing"], { cwd });
  assert.notEqual(applyRes.status, 0, "expected escaping usalyt.json symlink to fail");
  assert.match(applyRes.stderr, /outside|symbolic link/i);
  assert.equal(fs.readFileSync(themeCssPath, "utf8"), "/* original theme */\n");
  assert.equal(fs.readFileSync(outsideConfig, "utf8"), initialConfig);

  // 2. doctor ignores escaping .mcp.json symlink instead of reading outside files
  const doctorDir = makeWorkspace(t, "doctor-mcp-symlink");
  assert.equal(runCli(["init", "--yes"], { cwd: doctorDir }).status, 0);
  const outsideMcp = path.join(outside, "secret-mcp.json");
  fs.writeFileSync(
    outsideMcp,
    JSON.stringify({
      mcpServers: { usalyt: { command: "npx", args: ["-y", "@usalyt/mcp-server"] } },
    }),
  );
  fs.symlinkSync(outsideMcp, path.join(doctorDir, ".mcp.json"));

  const docRes = runCli(["doctor", "--json"], { cwd: doctorDir });
  assert.equal(docRes.status, 0, `${docRes.stdout}\n${docRes.stderr}`);
  const docData = JSON.parse(docRes.stdout);
  const mcpCheck = docData.checks.find((c) => c.id === "mcp");
  assert.equal(mcpCheck.status, "warn");
  assert.deepEqual(mcpCheck.details.configured, []);
  assert.deepEqual(mcpCheck.details.detectedFiles, []);
});

test("S3-B3: mcp init preserves string values with ,] and ,} and strips prototype keys during merge", (t) => {
  const cwd = makeWorkspace(t, "mcp-jsonc-proto");
  const cursorPath = path.join(cwd, ".cursor", "mcp.json");
  fs.mkdirSync(path.dirname(cursorPath), { recursive: true });
  fs.writeFileSync(
    cursorPath,
    [
      "{",
      "  // leading comment",
      '  "note": "keep, ] and keep, } intact",',
      '  "__proto__": { "pollutedRoot": true },',
      '  "constructor": { "pollutedCtor": true },',
      '  "prototype": { "pollutedProto": true },',
      '  "mcpServers": {',
      '    "__proto__": { "pollutedNested": true },',
      '    "constructor": { "bad": true },',
      '    "other": {',
      '      "command": "node",',
      '      "args": ["script.js", "a, ]", "b, }",], /* trailing comma */',
      "    },",
      "  },",
      "}",
      "",
    ].join("\n"),
  );

  const res = runCli(["mcp", "init", "--client", "cursor", "--yes"], { cwd });
  assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);

  const rawOut = fs.readFileSync(cursorPath, "utf8");
  assert.doesNotMatch(rawOut, /"__proto__"/);
  assert.doesNotMatch(rawOut, /"constructor"/);
  assert.doesNotMatch(rawOut, /"prototype"/);

  const parsed = JSON.parse(rawOut);
  assert.equal(parsed.note, "keep, ] and keep, } intact");
  assert.deepEqual(parsed.mcpServers.other, {
    command: "node",
    args: ["script.js", "a, ]", "b, }"],
  });
  assert.deepEqual(parsed.mcpServers.usalyt, {
    command: "npx",
    args: ["-y", "@usalyt/mcp-server"],
  });
});

test("S3-polish: add rejects internal symlinks pointing to a directory during planning", (t) => {
  const cwd = makeWorkspace(t, "symlink-dir");
  assert.equal(runCli(["init", "--yes"], { cwd }).status, 0);

  const internalDir = path.join(cwd, "some-internal-dir");
  const buttonDir = path.join(cwd, "src", "components", "ui", "button");
  fs.mkdirSync(internalDir, { recursive: true });
  fs.mkdirSync(buttonDir, { recursive: true });
  fs.symlinkSync(internalDir, path.join(buttonDir, "button.tsx"));

  const res = runCli(["add", "button", "--overwrite"], { cwd });
  assert.notEqual(res.status, 0, "expected symlink to directory to fail during planning");
  assert.match(res.stderr, /symbolic link to a directory/i);
  assert.equal(fs.existsSync(path.join(buttonDir, "index.ts")), false);
});
