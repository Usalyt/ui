import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { before, test } from "node:test";

import { buildRegistry } from "../src/registry-builder.ts";
import {
  RUNTIME_PEERS,
  externalPackageName,
  extractSpecifiers,
  listSourceItemNames,
  makeScratchDir,
  packageRoot,
  readNoticeLicenses,
  readUiPackageJson,
  resolveRegistrySource,
  runGenerator,
  uiSourceRoot,
  validateRegistry,
} from "./helpers.ts";

interface RegistryFile {
  path: string;
  type: string;
  content: string;
}

interface RegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  license: string;
  dependencies: string[];
  devDependencies: string[];
  registryDependencies: string[];
  dependencyVersions: Record<string, string>;
  files: RegistryFile[];
}

interface Registry {
  $schema: string;
  name: string;
  version: string;
  license: string;
  repository: { type: string; url: string; directory: string };
  dependencyLicenses: Record<string, string>;
  items: RegistryItem[];
}

const SOURCE_PATH_PATTERN =
  /^(?:components\/[a-z0-9]+(?:-[a-z0-9]+)*\/[A-Za-z0-9._-]+|blocks\/[a-z0-9]+(?:-[a-z0-9]+)*\/[A-Za-z0-9._-]+|lib\/[A-Za-z0-9._-]+|styles\/[A-Za-z0-9._-]+)$/;

const AUDITED_LICENSES: Record<string, string> = {
  "@base-ui/react": "MIT",
  "@fontsource-variable/inter": "OFL-1.1",
  "@hookform/resolvers": "MIT",
  "@tanstack/react-table": "MIT",
  "class-variance-authority": "Apache-2.0",
  clsx: "MIT",
  cmdk: "MIT",
  "embla-carousel-react": "MIT",
  "input-otp": "MIT",
  "lucide-react": "ISC",
  react: "MIT",
  "react-dom": "MIT",
  "react-hook-form": "MIT",
  "react-resizable-panels": "MIT",
  sonner: "MIT",
  "tailwind-merge": "MIT",
  tailwindcss: "MIT",
  zod: "MIT",
};

const runRoot = makeScratchDir("registry-data");
const generatedPath = path.join(runRoot, "registry.json");
const secondPath = path.join(runRoot, "registry-second.json");

let raw = "";
let registry: Registry;

before(() => {
  const result = runGenerator(["--source", uiSourceRoot, "--out", generatedPath]);

  assert.equal(result.status, 0, result.stderr);
  raw = fs.readFileSync(generatedPath, "utf8");
  registry = JSON.parse(raw) as Registry;
});

test("registry validates against the packaged JSON Schema", () => {
  const { valid, errors } = validateRegistry(registry);
  assert.deepEqual(errors, []);
  assert.equal(valid, true);

  // Release bumps (e.g. 0.0.2 or prereleases) must pass schema validation,
  // while non-SemVer strings must be rejected.
  assert.equal(validateRegistry({ ...registry, version: "0.0.2" }).valid, true);
  assert.equal(validateRegistry({ ...registry, version: "1.2.0-rc.1" }).valid, true);
  assert.equal(validateRegistry({ ...registry, version: "latest" }).valid, false);
});

test("registry declares local schema, version, license, and repository metadata", () => {
  assert.deepEqual(Object.keys(registry), [
    "$schema",
    "name",
    "version",
    "license",
    "repository",
    "dependencyLicenses",
    "items",
  ]);
  const registryPkg = JSON.parse(
    fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  ) as { version: string };
  assert.equal(registry.$schema, "./schema/registry.schema.json");
  assert.equal(registry.name, "usalyt");
  assert.equal(registry.version, registryPkg.version);
  assert.equal(registry.license, "MIT");
  assert.deepEqual(registry.repository, {
    type: "git",
    url: "git+https://github.com/Usalyt/ui.git",
    directory: "packages/registry",
  });
});

test("registry covers every primitive, block, shared lib module, and opt-in style", () => {
  const primitives = listSourceItemNames(path.join(uiSourceRoot, "components"));
  const blocks = listSourceItemNames(path.join(uiSourceRoot, "blocks"));
  const libs = fs
    .readdirSync(path.join(uiSourceRoot, "lib"), { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(".ts") &&
        !entry.name.endsWith(".d.ts") &&
        !entry.name.includes(".test.") &&
        !entry.name.includes(".spec.") &&
        !entry.name.includes(".stories."),
    )
    .map((entry) => entry.name.replace(/\.ts$/, ""))
    .sort();
  const stylesDir = path.resolve(uiSourceRoot, "..", "styles");
  const styles = fs
    .readdirSync(stylesDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(".css") &&
        entry.name !== "compiled.css" &&
        entry.name !== "globals.css",
    )
    .map((entry) => entry.name.replace(/\.css$/, ""))
    .sort();

  assert.ok(primitives.length >= 60);
  assert.ok(blocks.length >= 16);
  assert.ok(libs.includes("utils"));
  assert.ok(styles.includes("theme"));

  const expectedNames = [...primitives, ...blocks, ...libs, ...styles].sort();
  const itemNames = registry.items.map((item) => item.name);

  assert.deepEqual(itemNames, expectedNames);
  assert.equal(new Set(itemNames).size, itemNames.length);

  for (const item of registry.items) {
    if (primitives.includes(item.name)) {
      assert.equal(item.type, "registry:ui");
    } else if (blocks.includes(item.name)) {
      assert.equal(item.type, "registry:block");
      assert.ok(!item.title.endsWith("Block Block"), item.title);
    } else if (styles.includes(item.name)) {
      assert.equal(item.type, "registry:style");
    } else {
      assert.ok(libs.includes(item.name), `unexpected item: ${item.name}`);
      assert.equal(item.type, "registry:lib");
    }
  }
});

test("every item carries the MIT license and sorted dependency metadata", () => {
  for (const item of registry.items) {
    assert.equal(item.license, "MIT", item.name);
    assert.ok(item.title.length > 0, item.name);
    assert.ok(item.description.length > 0, item.name);
    assert.deepEqual(item.devDependencies, [], item.name);
    assert.deepEqual(item.dependencies, [...item.dependencies].sort(), item.name);
    assert.deepEqual(item.registryDependencies, [...item.registryDependencies].sort(), item.name);
    assert.deepEqual(Object.keys(item.dependencyVersions), item.dependencies, item.name);

    for (const dependency of item.dependencies) {
      assert.ok(
        typeof item.dependencyVersions[dependency] === "string" &&
          item.dependencyVersions[dependency].length > 0,
        `${item.name}: missing version range for ${dependency}`,
      );
    }
  }
});

test("every file entry points at non-empty embedded source", () => {
  for (const item of registry.items) {
    assert.ok(item.files.length > 0, item.name);
    assert.deepEqual(
      item.files.map((file) => file.path),
      [...item.files.map((file) => file.path)].sort(),
      item.name,
    );

    for (const file of item.files) {
      assert.match(file.path, SOURCE_PATH_PATTERN, `${item.name}: ${file.path}`);
      assert.ok(!path.isAbsolute(file.path));
      assert.ok(!file.path.split("/").includes(".."));
      assert.equal(file.type, item.type, file.path);

      const absolute = file.path.startsWith("styles/")
        ? path.resolve(uiSourceRoot, "..", file.path)
        : path.join(uiSourceRoot, file.path);
      assert.ok(fs.existsSync(absolute), `missing source file: ${absolute}`);
      assert.equal(
        file.content,
        fs.readFileSync(absolute, "utf8"),
        `embedded content differs: ${file.path}`,
      );
      assert.ok(file.content.trim().length > 0, `empty content: ${file.path}`);
    }
  }
});

test("registry dependencies match source imports", () => {
  const sourceToItem = new Map<string, string>();
  for (const item of registry.items) {
    for (const file of item.files) {
      sourceToItem.set(file.path, item.name);
    }
  }
  const knownPaths = new Set(sourceToItem.keys());

  for (const item of registry.items) {
    if (item.type === "registry:style") {
      assert.deepEqual(item.dependencies, []);
      assert.deepEqual(item.dependencyVersions, {});
      continue;
    }
    const expected = new Set<string>();

    for (const file of item.files) {
      for (const specifier of extractSpecifiers(file.content)) {
        const resolved = resolveRegistrySource(file.path, specifier, knownPaths);
        if (!resolved) {
          continue;
        }
        const dependency = sourceToItem.get(resolved);
        if (dependency && dependency !== item.name) {
          expected.add(dependency);
        }
      }
    }

    assert.deepEqual(item.registryDependencies, [...expected].sort(), item.name);
  }

  const utils = registry.items.find((item) => item.name === "utils");
  assert.ok(utils);
  const importingItems = registry.items
    .filter((item) => item.registryDependencies.includes("utils"))
    .map((item) => item.name);
  assert.ok(importingItems.length > 0);
});

test("npm dependencies and version ranges match UI package declarations", () => {
  const uiPackage = readUiPackageJson();
  const declared = {
    ...(uiPackage.dependencies ?? {}),
    ...(uiPackage.peerDependencies ?? {}),
  };

  for (const item of registry.items) {
    if (item.type === "registry:style") {
      assert.deepEqual(item.dependencies, []);
      assert.deepEqual(item.dependencyVersions, {});
      continue;
    }
    const expected = new Set<string>();

    for (const file of item.files) {
      for (const specifier of extractSpecifiers(file.content)) {
        const name = externalPackageName(specifier);
        if (name) {
          assert.ok(!RUNTIME_PEERS.has(name), `${item.name}: peer dependency leaked into ${name}`);
          expected.add(name);
        }
      }
    }

    const expectedNames = [...expected].sort();
    assert.deepEqual(item.dependencies, expectedNames, item.name);

    const expectedVersions: Record<string, string> = {};
    for (const name of expectedNames) {
      assert.ok(declared[name], `${item.name}: ${name} is not declared by @usalyt/ui`);
      expectedVersions[name] = declared[name];
    }
    assert.deepEqual(item.dependencyVersions, expectedVersions, item.name);
  }
});

test("dependency license map matches the audited workspace notices", () => {
  const uiPackage = readUiPackageJson();
  const directDependencies = [
    ...Object.keys(uiPackage.dependencies ?? {}),
    ...Object.keys(uiPackage.peerDependencies ?? {}),
  ].sort();

  assert.deepEqual(Object.keys(registry.dependencyLicenses), directDependencies);

  const notices = readNoticeLicenses();
  for (const name of directDependencies) {
    assert.equal(
      registry.dependencyLicenses[name],
      notices[name],
      `license for ${name} must come from THIRD_PARTY_NOTICES.md`,
    );
  }

  assert.deepEqual(registry.dependencyLicenses, AUDITED_LICENSES);
});

test("output has no absolute paths, timestamps, or former branding", () => {
  assert.ok(!raw.includes(uiSourceRoot));
  assert.ok(!raw.includes(path.resolve(uiSourceRoot, "..")));
  assert.ok(!raw.includes("/home/"));
  assert.ok(!raw.includes("tu-ui"));
  assert.ok(!raw.includes("tu-ui.dev"));
  assert.doesNotMatch(raw, /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  assert.ok(raw.endsWith("\n"));
  assert.equal(raw, `${JSON.stringify(registry, null, 2)}\n`);
});

test("two generations are byte-identical", () => {
  const second = runGenerator(["--source", uiSourceRoot, "--out", secondPath]);

  assert.equal(second.status, 0, second.stderr);
  assert.equal(fs.readFileSync(secondPath, "utf8"), raw);

  const rewritten = runGenerator(["--source", uiSourceRoot, "--out", generatedPath]);
  assert.equal(rewritten.status, 0, rewritten.stderr);
  assert.equal(fs.readFileSync(generatedPath, "utf8"), raw);
});

test("discovers multiple registry:lib modules and opt-in registry:style sheets in an isolated temp tree", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "usalyt-registry-multi-"));

  try {
    const srcDir = path.join(tmpDir, "src");
    const stylesDir = path.join(tmpDir, "styles");
    fs.mkdirSync(path.join(srcDir, "lib"), { recursive: true });
    fs.mkdirSync(path.join(srcDir, "components", "kinetic-box"), { recursive: true });
    fs.mkdirSync(path.join(srcDir, "blocks", "hero-deck"), { recursive: true });
    fs.mkdirSync(stylesDir, { recursive: true });

    fs.writeFileSync(
      path.join(tmpDir, "package.json"),
      JSON.stringify(
        {
          name: "@usalyt/ui",
          dependencies: {
            clsx: "^2.1.1",
            "tailwind-merge": "^3.0.0",
          },
          peerDependencies: {
            react: "^19.0.0",
          },
        },
        null,
        2,
      ),
    );

    fs.writeFileSync(
      path.join(srcDir, "lib", "utils.ts"),
      `import { clsx } from "clsx";\nimport { twMerge } from "tailwind-merge";\nexport function cn(...inputs: string[]) {\n  return twMerge(clsx(inputs));\n}\n`,
    );
    fs.writeFileSync(
      path.join(srcDir, "lib", "motion-utils.ts"),
      `import { cn } from "./utils";\nexport function motionClass(active: boolean) {\n  return cn("transition-transform", active ? "scale-100" : "scale-95");\n}\n`,
    );
    // Excluded lib files: tests, specs, declaration files
    fs.writeFileSync(
      path.join(srcDir, "lib", "motion-utils.test.ts"),
      `export const ignoredTest = true;\n`,
    );
    fs.writeFileSync(
      path.join(srcDir, "lib", "motion-utils.spec.ts"),
      `export const ignoredSpec = true;\n`,
    );
    fs.writeFileSync(path.join(srcDir, "lib", "ambient.d.ts"), `export type Ignored = string;\n`);

    fs.writeFileSync(
      path.join(srcDir, "components", "kinetic-box", "kinetic-box.tsx"),
      `import { cn } from "../../lib/utils";\nimport { motionClass } from "../../lib/motion-utils";\nexport function KineticBox() {\n  return <div className={cn(motionClass(true))} />;\n}\n`,
    );
    fs.writeFileSync(
      path.join(srcDir, "components", "kinetic-box", "index.ts"),
      `export { KineticBox } from "./kinetic-box";\n`,
    );
    fs.writeFileSync(
      path.join(srcDir, "blocks", "hero-deck", "hero-deck.tsx"),
      `import { KineticBox } from "../../components/kinetic-box";\nimport { motionClass } from "../../lib/motion-utils";\nexport function HeroDeck() {\n  return <section className={motionClass(true)}><KineticBox /></section>;\n}\n`,
    );

    fs.writeFileSync(
      path.join(stylesDir, "theme.css"),
      `@theme {\n  --color-canvas: #f4f3ef;\n}\n`,
    );
    fs.writeFileSync(
      path.join(stylesDir, "motion.css"),
      `@keyframes dot-ripple {\n  from { opacity: 0; }\n  to { opacity: 1; }\n}\n`,
    );
    // Excluded stylesheets
    fs.writeFileSync(path.join(stylesDir, "compiled.css"), `/* compiled output */\n`);
    fs.writeFileSync(path.join(stylesDir, "globals.css"), `@import "tailwindcss";\n`);

    const result = await buildRegistry({
      sourceRoot: srcDir,
      packageRoot,
    });

    const { valid, errors } = validateRegistry(result.registry);
    assert.deepEqual(errors, []);
    assert.equal(valid, true);

    assert.deepEqual(result.stats, {
      primitives: 1,
      blocks: 1,
      libraries: 2,
      styles: 2,
      items: 6,
    });

    const byName = new Map(result.registry.items.map((item) => [item.name, item]));
    assert.deepEqual(
      [...byName.keys()],
      ["hero-deck", "kinetic-box", "motion", "motion-utils", "theme", "utils"],
    );

    // Ensure excluded files never leak into the registry
    const allFilePaths = result.registry.items.flatMap((item) =>
      item.files.map((file) => file.path),
    );
    assert.ok(!allFilePaths.some((filePath) => filePath.includes(".test.")));
    assert.ok(!allFilePaths.some((filePath) => filePath.includes(".spec.")));
    assert.ok(!allFilePaths.some((filePath) => filePath.endsWith(".d.ts")));
    assert.ok(!allFilePaths.includes("styles/compiled.css"));
    assert.ok(!allFilePaths.includes("styles/globals.css"));

    // Backward-compatible utils & theme metadata
    const utilsItem = byName.get("utils");
    assert.ok(utilsItem);
    assert.equal(utilsItem.type, "registry:lib");
    assert.equal(utilsItem.title, "Utils");
    assert.equal(utilsItem.description, "Shared cn() class merge utility for Usalyt components.");

    const themeItem = byName.get("theme");
    assert.ok(themeItem);
    assert.equal(themeItem.type, "registry:style");
    assert.equal(themeItem.title, "Theme");
    assert.equal(
      themeItem.description,
      "Usalyt Tailwind CSS v4 @theme tokens, dark/light surfaces, and motion primitives.",
    );

    // Auto-discovered extra lib & style
    const motionUtilsItem = byName.get("motion-utils");
    assert.ok(motionUtilsItem);
    assert.equal(motionUtilsItem.type, "registry:lib");
    assert.equal(motionUtilsItem.title, "Motion Utils");
    assert.deepEqual(motionUtilsItem.registryDependencies, ["utils"]);
    assert.deepEqual(
      motionUtilsItem.files.map((file) => file.path),
      ["lib/motion-utils.ts"],
    );

    const motionStyleItem = byName.get("motion");
    assert.ok(motionStyleItem);
    assert.equal(motionStyleItem.type, "registry:style");
    assert.equal(motionStyleItem.title, "Motion");
    assert.deepEqual(motionStyleItem.dependencies, []);
    assert.deepEqual(motionStyleItem.registryDependencies, []);
    assert.deepEqual(
      motionStyleItem.files.map((file) => file.path),
      ["styles/motion.css"],
    );

    // Components & blocks importing ../../lib/<name> automatically list <name>
    const kineticBox = byName.get("kinetic-box");
    assert.ok(kineticBox);
    assert.deepEqual(kineticBox.registryDependencies, ["motion-utils", "utils"]);

    const heroDeck = byName.get("hero-deck");
    assert.ok(heroDeck);
    assert.deepEqual(heroDeck.registryDependencies, ["kinetic-box", "motion-utils"]);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("rejects colliding item names across lib modules and opt-in styles", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "usalyt-registry-collision-"));

  try {
    const srcDir = path.join(tmpDir, "src");
    const stylesDir = path.join(tmpDir, "styles");
    fs.mkdirSync(path.join(srcDir, "lib"), { recursive: true });
    fs.mkdirSync(path.join(srcDir, "components"), { recursive: true });
    fs.mkdirSync(path.join(srcDir, "blocks"), { recursive: true });
    fs.mkdirSync(stylesDir, { recursive: true });

    fs.writeFileSync(
      path.join(tmpDir, "package.json"),
      JSON.stringify({ name: "@usalyt/ui", dependencies: { clsx: "^2.1.1" } }),
    );
    fs.writeFileSync(
      path.join(srcDir, "lib", "utils.ts"),
      `import { clsx } from "clsx";\nexport const cn = (...a: string[]) => clsx(a);\n`,
    );
    fs.writeFileSync(path.join(srcDir, "lib", "motion.ts"), `export const x = 1;\n`);
    fs.writeFileSync(path.join(stylesDir, "theme.css"), `:root {}\n`);
    fs.writeFileSync(path.join(stylesDir, "motion.css"), `@keyframes a { to { opacity: 1; } }\n`);

    await assert.rejects(
      () => buildRegistry({ sourceRoot: srcDir, packageRoot }),
      /Duplicate registry item name "motion"/,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
