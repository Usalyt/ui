import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  PACKAGE_LICENSE_CONTRACTS,
  validatePackageLicense,
} from "../package-licenses.mjs";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(testDir, "../..");

const PACKAGE_DIRS = {
  "@usalyt/ui": "packages/ui",
  "@usalyt/registry": "packages/registry",
  "@usalyt/cli": "packages/cli",
  "@usalyt/mcp-server": "packages/mcp-server",
  "@usalyt/tsconfig": "packages/tsconfig",
  "@usalyt/eslint-config": "packages/eslint-config",
};

function readPackage(name) {
  const dir = path.join(workspaceRoot, PACKAGE_DIRS[name]);
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  const licenseText = fs.readFileSync(path.join(dir, "LICENSE"), "utf8");
  return { manifest, licenseText };
}

test("all six package licenses match their MIT contract", () => {
  for (const name of Object.keys(PACKAGE_LICENSE_CONTRACTS)) {
    const { manifest, licenseText } = readPackage(name);
    assert.deepEqual(validatePackageLicense(name, manifest.license, licenseText), [], name);
  }
});

test("every public package requires MIT", () => {
  for (const name of Object.keys(PACKAGE_LICENSE_CONTRACTS)) {
    assert.equal(PACKAGE_LICENSE_CONTRACTS[name].license, "MIT", name);
  }
});

test("packages reject the previous GPL-3.0-only declaration", () => {
  for (const name of Object.keys(PACKAGE_LICENSE_CONTRACTS)) {
    const { licenseText } = readPackage(name);
    assert.notDeepEqual(
      validatePackageLicense(name, "GPL-3.0-only", licenseText),
      [],
      name,
    );
  }
});

test("packages reject a missing license identifier", () => {
  const { licenseText } = readPackage("@usalyt/ui");
  assert.notDeepEqual(validatePackageLicense("@usalyt/ui", undefined, licenseText), []);
});

test("unknown package is rejected", () => {
  assert.notDeepEqual(validatePackageLicense("@usalyt/unknown", "MIT", "MIT License"), []);
});

test("missing license text is rejected", () => {
  assert.notDeepEqual(validatePackageLicense("@usalyt/tsconfig", "MIT", ""), []);
});

test("packages reject incomplete MIT legal text", () => {
  const { licenseText } = readPackage("@usalyt/tsconfig");
  const warrantyIndex = licenseText.indexOf("THE SOFTWARE IS PROVIDED");
  const incomplete = [
    "MIT License\nPermission is hereby granted, free of charge",
    licenseText.slice(0, warrantyIndex),
  ];
  for (const text of incomplete) {
    assert.notDeepEqual(
      validatePackageLicense("@usalyt/ui", "MIT", text),
      [],
    );
  }

  const formatted = licenseText
    .replace(/\n/g, "\r\n")
    .replace(
      "Permission is hereby granted, free of charge",
      "Permission is hereby granted,   free of charge",
    );
  assert.deepEqual(validatePackageLicense("@usalyt/ui", "MIT", formatted), []);
});
