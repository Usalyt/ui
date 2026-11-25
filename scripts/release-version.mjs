import fs from "node:fs";
import path from "node:path";

export const PUBLIC_PACKAGES = [
  ["@usalyt/ui", "packages/ui"],
  ["@usalyt/registry", "packages/registry"],
  ["@usalyt/cli", "packages/cli"],
  ["@usalyt/mcp-server", "packages/mcp-server"],
  ["@usalyt/tsconfig", "packages/tsconfig"],
  ["@usalyt/eslint-config", "packages/eslint-config"],
];

const VERSION_PATTERN = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

export function readFixedGroupVersion(workspaceRoot) {
  const versions = new Set();

  for (const [expectedName, relativeDir] of PUBLIC_PACKAGES) {
    const manifestPath = path.join(workspaceRoot, relativeDir, "package.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (manifest.name !== expectedName) {
      throw new Error(
        `Identity mismatch in ${manifestPath}: expected "${expectedName}", found "${String(manifest.name)}".`,
      );
    }
    if (typeof manifest.version !== "string" || !VERSION_PATTERN.test(manifest.version)) {
      throw new Error(`${manifestPath} has an invalid version: ${String(manifest.version)}.`);
    }
    versions.add(manifest.version);
  }

  if (versions.size !== 1) {
    throw new Error(
      `The public package group is not fixed: found versions ${[...versions].sort().join(", ")}.`,
    );
  }

  return [...versions][0];
}
