# @usalyt/mcp-server

AI-native [Model Context Protocol](https://modelcontextprotocol.io/) (MCP) stdio server for the Usalyt design system and component registry. It gives MCP-capable coding agents compact component discovery, project-aware source code retrieval, Braun/Graphite + Nothing OS theme generation, WCAG contrast auditing, design tokens, resources, and workflow prompts — completely offline with zero network access.

- Package: `@usalyt/mcp-server`
- Executable: `usalyt-mcp`
- License: `MIT`
- Node.js: `>=20`

## Quick start

Configure your MCP client automatically with the Usalyt CLI:

```bash
npx usalyt mcp init
```

Or target a specific client directly:

```bash
npx usalyt mcp init --client antigravity
npx usalyt mcp init --client claude
npx usalyt mcp init --client cursor
npx usalyt mcp init --client vscode
npx usalyt mcp init --client zed
```

### Install locally (optional)

```bash
pnpm add -D @usalyt/mcp-server
pnpm exec usalyt-mcp
```

`@usalyt/mcp-server` depends on `@usalyt/registry`, which ships the component catalog, stylesheets, and theme presets. The server resolves `@usalyt/registry` via Node package resolution, so it works from any working directory.

## Client configuration

### Antigravity

`npx usalyt mcp init --client antigravity` writes a project-local `mcp_config.json`. For global Antigravity setup across all workspaces, add to `~/.gemini/antigravity/mcp_config.json`:

```json
{
  "mcpServers": {
    "usalyt": {
      "command": "npx",
      "args": ["-y", "@usalyt/mcp-server"]
    }
  }
}
```

### Claude Code

Register via the Claude CLI:

```bash
claude mcp add usalyt -- npx -y @usalyt/mcp-server
```

Or add to `.mcp.json` in your repository root:

```json
{
  "mcpServers": {
    "usalyt": {
      "command": "npx",
      "args": ["-y", "@usalyt/mcp-server"]
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "usalyt": {
      "command": "npx",
      "args": ["-y", "@usalyt/mcp-server"]
    }
  }
}
```

### VS Code

Add to `.vscode/mcp.json` (VS Code uses the top-level `"servers"` key):

```json
{
  "servers": {
    "usalyt": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@usalyt/mcp-server"]
    }
  }
}
```

### Zed

Add to Zed's `settings.json` under `"context_servers"`:

```json
{
  "context_servers": {
    "usalyt": {
      "command": {
        "path": "npx",
        "args": ["-y", "@usalyt/mcp-server"]
      }
    }
  }
}
```

> To run a locally installed copy instead of `npx`, replace `"command": "npx", "args": ["-y", "@usalyt/mcp-server"]` with `"command": "pnpm", "args": ["exec", "usalyt-mcp"]`.

## Tools

Every tool is read-only and idempotent (`annotations: { readOnlyHint: true, idempotentHint: true }`).

| Tool                   | Arguments                                                                                                                              | Description                                                                                                                                                                                                                                                                                |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `list_components`      | `{ type?, category? }`                                                                                                                 | Returns a compact JSON array of registry metadata (`name`, `type`, `title`, `description`, `license`, `dependencies`, `devDependencies`, `registryDependencies`, `filePaths`) with embedded file contents stripped.                                                                        |
| `get_component_code`   | `{ name }`                                                                                                                             | Backward-compatible raw `item.files` JSON array for a single component, with fuzzy name suggestions on miss.                                                                                                                                                                               |
| `search_components`    | `{ query, type?, limit? }`                                                                                                             | Ranked keyword, dependency, and typo-tolerant search returning compact metadata entries and `npx usalyt add <name>` commands.                                                                                                                                                              |
| `get_component`        | `{ name, includeDependencies?, cwd? }`                                                                                                 | Enriched component payload with dependencies, versions, transitive `registryDependencies` (and their files when `includeDependencies: true`), optional `"use client"` stripping (`rsc: false`) and safe alias import rewriting from `cwd`'s `usalyt.json`, plus exact CLI install command. |
| `get_components_batch` | `{ names, includeDependencies? }`                                                                                                      | Fetches multiple components in one round trip with deduplicated transitive `registryDependencies`, deduplicated npm `dependencies`, and a single combined `npx usalyt add ...` command.                                                                                                    |
| `list_theme_presets`   | `{}`                                                                                                                                   | Lists all 6 curated theme presets (`graphite`, `nothing`, `linear`, `minimal-light`, `console-dense`, `editorial-stone`) and every customizable axis (`base`, `accent`, `radius`, `density`, `font`, `displayFont`, `borderStyle`, `surfacePattern`, `motion`, `defaultMode`).             |
| `generate_theme_css`   | `{ preset?, base?, accent?, radius?, density?, font?, displayFont?, borderStyle?, surfacePattern?, motion?, semantic?, defaultMode? }` | Resolves a theme preset and axis overrides into normalized `config`, standalone CSS override block, light/dark WCAG contrast audit, and exact `npx usalyt theme apply ...` CLI command.                                                                                                    |
| `get_design_tokens`    | `{ category? }`                                                                                                                        | Parses semantic CSS custom properties (`--*`) from the registry's `styles/theme.css` (`all`, `color`, `type`, `spacing`, `radius`, `motion`, `surface`) with light and dark polarity values.                                                                                               |
| `audit_contrast`       | `{ foreground, background }`                                                                                                           | Computes exact WCAG 2.1 contrast ratio (`ratio`, `aaNormal`, `aaLarge`, `aaaNormal`, `aaaLarge`, `uiComponent`) for two 3- or 6-digit hex colors.                                                                                                                                          |
| `inspect_project`      | `{ cwd }`                                                                                                                              | Safely inspects `usalyt.json`, `package.json`, and contained component aliases inside `cwd`, reporting theme preset, aliases, `rsc`, detected installed Usalyt components, and missing peer/component dependencies.                                                                        |

## Resources & Resource Templates

### Static resources

| URI                                 | MIME Type          | Contents                                                                                                                  |
| ----------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `usalyt://catalog`                  | `application/json` | Compact metadata catalog of all registry items (without embedded file contents).                                          |
| `usalyt://tokens/theme`             | `text/css`         | Full Tailwind CSS v4 `@theme` design tokens, dual-polarity surface ladders, and motion keyframes from `styles/theme.css`. |
| `usalyt://guidelines/design-system` | `text/markdown`    | Braun/Graphite and Nothing OS composition rules, semantic token discipline, WCAG contrast floors, and Base UI patterns.   |

### Resource templates

| URI Template                 | MIME Type          | Contents                                                                                                            |
| ---------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `usalyt://components/{name}` | `application/json` | Enriched component, utility, or stylesheet item with metadata, transitive dependencies, files, and install command. |
| `usalyt://blocks/{name}`     | `application/json` | Enriched composed UI block with metadata, transitive dependencies, files, and install command.                      |

## Prompts

| Prompt                 | Arguments                                       | Purpose                                                                                                                                                    |
| ---------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build-screen`         | `description` (required), `preset` (optional)   | Guides an agent to inspect the project, discover and batch-fetch Usalyt primitives/blocks, and compose an accessible screen with semantic tokens.          |
| `apply-brand-theme`    | `brandColor` (optional), `aesthetic` (optional) | Guides an agent through preset selection, contrast verification, CSS generation, and `npx usalyt theme apply`.                                             |
| `build-nothing-widget` | `metric` (required), `size` (optional)          | Guides an agent to build a Nothing OS / Braun industrial hardware telemetry widget with OLED contrast, stark borders, and `prefers-reduced-motion` safety. |
| `migrate-to-usalyt`    | `framework` (optional)                          | Guides an agent to audit a React codebase and plan an incremental migration to Usalyt (Base UI `render` prop + Tailwind CSS v4 `@theme` tokens).           |

## Protocol, Security & Error Contract

- **Protocol-pure stdout**: `stdout` carries newline-delimited JSON-RPC MCP frames only. The server never writes logs to `stdout`.
- **Actionable stderr**: Fatal startup diagnostics (missing or malformed `@usalyt/registry/registry.json`) are written to `stderr` with a non-zero exit code.
- **Path containment**: `inspect_project` and `get_component({ cwd })` validate that `cwd` is an existing directory and resolve `usalyt.json`, `package.json`, and `aliases.*` via `realpath` containment checks, blocking path traversal and symlink escapes outside `cwd`.
- **Non-fatal tool errors**: Invalid arguments, unknown component names (with fuzzy suggestions), invalid hex strings, and rejected theme inputs return `{ isError: true }` while keeping the stdio server process alive.

| Situation                            | Behavior                                                                     |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| Unknown component name               | Tool result with `isError: true` and fuzzy suggestions; process continues    |
| Invalid tool argument or hex color   | Tool result with `isError: true` with actionable guidance; process continues |
| Unknown tool name                    | JSON-RPC `MethodNotFound` error; process continues                           |
| Unknown resource URI or prompt       | JSON-RPC `InvalidParams` error; process continues                            |
| Missing or invalid packaged registry | `stderr` message naming `@usalyt/registry/registry.json`; non-zero exit      |

## License

First-party code in this package is licensed under `MIT` (see `LICENSE`). Third-party dependency notices are recorded in `NOTICE` and `THIRD_PARTY_NOTICES.md`. See `CHANGELOG.md` for release history.
