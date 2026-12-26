# @usalyt/cli

Component distribution CLI for the Usalyt component platform. It installs the
registry source of Usalyt primitives, blocks, utility libraries, and stylesheets
directly into a consumer project so the generated code remains readable,
customizable, and owned by your codebase.

- Registry data and theme presets come from the installed `@usalyt/registry`
  package (`@usalyt/registry/registry.json` and `@usalyt/registry/theme-presets`).
- Consumer configuration lives in `usalyt.json`.
- The executable is named `usalyt`.
- Every write is strictly confined to the target project root (rejecting path
  traversals, absolute aliases, and escaping or dangling symbolic links), and
  existing files are preserved unless `--overwrite` is passed.
- Dependency installation is never implicit. The CLI prints the exact package
  manager command (`pnpm`, `npm`, `yarn`, or `bun`) and only executes it with
  `--install` plus confirmed consent (`--yes` or interactive prompt).

## Requirements

- Node.js 20 or newer
- A supported package manager (`pnpm`, `npm`, `yarn`, or `bun`)

## Run

```bash
# Recommended: run the published binary without a global install
pnpm dlx @usalyt/cli --help

# npm-compatible invocation
npx @usalyt/cli --help
```

Both commands resolve the packaged registry through the installed
`@usalyt/registry` dependency.

## Commands

### `usalyt init`

Initializes a project for Usalyt:

1. Auto-detects the project framework (`next-app`, `next-pages`, `vite`, `astro`,
   `remix`, or `unknown`) from `package.json`, config files, and directory layout,
   inferring sensible defaults for `rsc` and the Tailwind CSS entry path.
2. Aligns aliases to wildcard path mappings in `tsconfig.json` /
   `tsconfig.app.json` (for example `"@/*": ["./src/*"]`) when present.
3. Writes `usalyt.json` (including `"$schema"` and optional `theme` metadata).
4. Copies `lib/utils.ts` (`cn()`) into the resolved `aliases.utils` destination
   (skipped silently if it already exists unless `--overwrite` is passed).
5. Writes `usalyt-theme.css` beside your Tailwind CSS entry and inserts
   `@import "./usalyt-theme.css";` (unless `--no-theme` is passed).

```bash
usalyt init                                # interactive prompts when attached to a TTY
usalyt init --yes                          # accept detected defaults without prompting
usalyt init --yes --preset nothing         # initialize with the Nothing preset
usalyt init --yes --base graphite --accent signal-orange --motion crisp
usalyt init --no-theme                     # skip writing usalyt-theme.css and CSS import
usalyt init --overwrite                    # replace existing usalyt.json, utils.ts, and theme CSS
usalyt init --yes --cwd ./apps/web         # initialize another directory
```

Flags:

| Flag                       | Description                                                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `--yes`, `-y`              | Use detected defaults without prompting.                                                                                      |
| `--overwrite`, `-o`        | Replace an existing `usalyt.json`, `utils` file, and theme stylesheet.                                                        |
| `--cwd <dir>`              | Target project directory (defaults to the current working directory).                                                         |
| `--no-theme`               | Skip writing `usalyt-theme.css` and updating the Tailwind CSS entry.                                                          |
| `--preset <name\|url>`     | Named theme preset (`graphite`, `nothing`, `linear`, `console-dense`, `minimal-light`, `editorial-stone`) or Theme Studio URL |
| `--base <palette>`         | Surface base palette (`graphite`, `nothing`, `linear`, `zinc`, `slate`, `stone`).                                             |
| `--accent <accent>`        | Primary accent (`signal-orange`, `nothing-red`, `lavender`, `cobalt`, `emerald`, `amber`, `crimson`, `monochrome`, `#RRGGBB`) |
| `--radius <scale>`         | Border radius scale (`none`, `sm`, `md`, `lg`, `xl`).                                                                         |
| `--density <scale>`        | Spacing density scale (`compact`, `default`, `comfortable`).                                                                  |
| `--font <stack>`           | Sans font stack (`inter`, `system`, `geist`, `jakarta`).                                                                      |
| `--mode <polarity>`        | Default theme polarity (`dark`, `light`).                                                                                     |
| `--display-font <font>`    | Display font override (`inherit`, `doto`).                                                                                    |
| `--border-style <style>`   | Border and elevation style (`hairline`, `crisp`, `stark`).                                                                    |
| `--surface-pattern <name>` | Background surface texture pattern (`none`, `dots`, `hatch`, `grid`).                                                         |
| `--motion <profile>`       | Motion curve and duration profile (`tactile`, `crisp`, `minimal`, `none`).                                                    |

Default `usalyt.json` shape:

```json
{
  "$schema": "https://usalyt.dev/schema/usalyt.json",
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/globals.css",
    "baseColor": "neutral"
  },
  "theme": {
    "preset": "nothing",
    "base": "nothing",
    "accent": "nothing-red",
    "radius": "md",
    "density": "default",
    "font": "inter",
    "defaultMode": "dark",
    "displayFont": "doto",
    "borderStyle": "stark",
    "surfacePattern": "dots",
    "motion": "crisp"
  },
  "aliases": {
    "components": "@/src/components/ui",
    "utils": "@/src/lib/utils"
  }
}
```

Existing `usalyt.json` files without `$schema` or the optional `theme` axes
continue to work without modification. If `usalyt.json` already exists, `init`
exits non-zero without modifying it unless `--overwrite` is passed.

### `usalyt add`

Installs one or more registry items (`registry:ui`, `registry:block`,
`registry:lib`, `registry:style`) plus every transitive `registryDependencies`
entry, rewriting internal imports and honoring `rsc` (`"use client"` stripping
when `rsc: false`).

```bash
usalyt add button
usalyt add button badge dialog
usalyt add auth-form
usalyt add button --dry-run
usalyt add button --cwd ./apps/web
usalyt add --all
```

When run with no component names in an interactive TTY (without `--yes`), `add`
presents an interactive component picker; in non-interactive environments it
exits non-zero with an actionable error.

Flags:

| Flag                | Behavior                                                                                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--all`, `-a`       | Install every item in the packaged registry.                                                                                                                   |
| `--dry-run`         | Print planned writes, skips, and missing dependencies/versions without modifying any files or running a package manager.                                       |
| `--cwd <dir>`       | Target project directory (defaults to the current working directory).                                                                                          |
| `--overwrite`, `-o` | Replace existing destination files. Without it, existing transitive dependencies are skipped while conflicts on directly requested items abort before writing. |
| `--install`         | Install missing npm `dependencies` and `devDependencies` using the detected package manager (`pnpm`, `npm`, `yarn`, or `bun`) after confirming consent.        |
| `--yes`, `-y`       | Confirm dependency installation without an interactive prompt.                                                                                                 |

#### Dependencies and `--install`

`add` collects both runtime `dependencies` and `devDependencies` across every
installed item (including transitive registry dependencies), filters out
packages already declared in `package.json`, and prints the exact command(s) for
the detected package manager (`pnpm`, `npm`, `yarn`, or `bun`) together with
recommended semver ranges from `dependencyVersions`:

```text
Dependencies: pnpm add @base-ui/react class-variance-authority clsx lucide-react tailwind-merge
Versions: @base-ui/react@^1.6.0 class-variance-authority@^0.7.1 clsx@^2.1.1 lucide-react@^1.25.0 tailwind-merge@^3.0.2
Dependencies were not installed. Run the command above, or pass --install --yes to execute it.
```

- Without `--install`, `add` never invokes a package manager.
- With `--install` and without `--yes`, `add` prompts for confirmation on an
  interactive TTY and skips execution in non-interactive sessions.
- With `--install --yes`, `add` executes the detected package manager (`pnpm`,
  `npm`, `yarn`, or `bun`) with the versioned specs from `dependencyVersions`
  for missing runtime and dev dependencies (never executed under `--dry-run`).

#### Aliases and path containment

Aliases are destination paths relative to the consumer root (`@/` and `~/` are
mapped through `tsconfig.json` `compilerOptions.paths` when detected, or treated
as root-relative otherwise):

- `aliases.components` receives one subdirectory per UI component (and per block
  unless `aliases.blocks` is set).
- `aliases.utils` is the destination file for `cn()` (`.ts` is appended when no
  extension is given); additional `registry:lib` items are written beside it.
- `theme` writes `usalyt-theme.css` beside `tailwind.css`; opt-in
  `registry:style` companions (such as `motion`) write `usalyt-<name>.css`
  beside it.
- Absolute aliases, `..` traversal outside the target root, and escaping or
  dangling symbolic links are rejected before any write.

### `usalyt diff`

Compares locally installed registry files against the packaged registry using a
unified Myers/LCS diff (with `@@ -a,b +c,d @@` hunk headers and surrounding
context lines), honoring `tsconfig.json` import rewriting, `rsc`, and any
persisted theme preset in `usalyt.json`.

```bash
usalyt diff                    # compare all locally installed registry files
usalyt diff button             # compare a specific component
usalyt diff button --full      # show complete diff without the 40-line cap
usalyt diff --exit-code        # exit 1 when modified or missing files are found
usalyt diff --json --exit-code # structured JSON diff report for CI checks
usalyt diff --cwd ./apps/web
```

Flags:

| Flag          | Description                                                                       |
| ------------- | --------------------------------------------------------------------------------- |
| `--full`      | Print every diff line without truncating at 40 lines.                             |
| `--exit-code` | Exit with status `1` when differences or missing files are found (`0` otherwise). |
| `--json`      | Emit a structured JSON diff report (`checked`, `changed`, `files[].hunks`, etc.). |
| `--cwd <dir>` | Target project directory (defaults to the current working directory).             |

Without `--exit-code`, `diff` exits `0` even when local modifications exist.

### `usalyt list`

Lists every item in the packaged registry.

```bash
usalyt list
usalyt list --json
```

`--json` prints a single JSON document with `name`, `version`, `count`, and an
`items` array (`name`, `type`, `title`, `description`, `license`,
`dependencies`, `registryDependencies`).

### `usalyt search`

Performs ranked keyword search across `name`, `title`, `description`, and
`dependencies`, with optional type filtering.

```bash
usalyt search button
usalyt search zod --json
usalyt search --type registry:block
usalyt search motion --type registry:style --json
```

Flags:

| Flag            | Description                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------- |
| `--type <type>` | Filter by item type (`registry:ui`, `registry:block`, `registry:lib`, or `registry:style`). |
| `--json`        | Print ranked matches as machine-readable JSON.                                              |

### `usalyt view`

Displays metadata, npm dependencies (with recommended versions), direct and
transitive `registryDependencies`, file paths, and a source preview for a single
registry item.

```bash
usalyt view button
usalyt view auth-form --json
```

Flags:

| Flag     | Description                                                 |
| -------- | ----------------------------------------------------------- |
| `--json` | Print full item metadata and complete source files as JSON. |

### `usalyt doctor`

Runs structured health diagnostics against a Usalyt project:

1. `usalyt.json` presence, JSON/schema validity, and alias containment.
2. `aliases.utils` (`cn()`) file existence.
3. Tailwind CSS entry presence, `@import "./usalyt-theme.css";`, and sibling
   `usalyt-theme.css`.
4. `tailwindcss` declaration in `package.json`.
5. Local component drift count against the packaged registry.
6. Detected MCP client configurations (`claude`, `cursor`, `vscode`, `zed`,
   `antigravity`).

```bash
usalyt doctor
usalyt doctor --cwd ./apps/web
usalyt doctor --json
```

Exits `0` when no checks fail (warnings do not fail the exit code) and `1` when
one or more checks report `fail`.

### `usalyt theme`

Lists curated presets or applies preset and design-token overrides idempotently
to `usalyt-theme.css` and `usalyt.json` without touching installed components.

```bash
usalyt theme list
usalyt theme list --json
usalyt theme apply --preset nothing
usalyt theme apply --base graphite --accent signal-orange --display-font doto --motion crisp
usalyt theme apply --from-url "https://usalyt.dev/themes?base=nothing&accent=nothing-red&borderStyle=stark&surfacePattern=dots&motion=crisp&mode=dark"
usalyt theme apply --preset nothing --cwd ./apps/web
```

`theme apply` supports all theme flags from `init` (`--preset`, `--base`,
`--accent`, `--radius`, `--density`, `--font`, `--mode`, `--display-font`,
`--border-style`, `--surface-pattern`, `--motion`, `--cwd`) plus `--from-url
<url>` to validate and decode Theme Studio URLs safely.

### `usalyt mcp init`

Creates or cleanly merges the MCP client configuration file pointing to
`npx -y @usalyt/mcp-server`, preserving existing settings and sibling servers
while enforcing strict project-root and symlink containment.

```bash
usalyt mcp init                             # interactive client picker on TTY (defaults to claude)
usalyt mcp init --client claude --yes       # writes/merges .mcp.json
usalyt mcp init --client cursor --yes       # writes/merges .cursor/mcp.json
usalyt mcp init --client vscode --yes       # writes/merges .vscode/mcp.json ("servers")
usalyt mcp init --client zed --yes          # writes/merges .zed/settings.json ("context_servers")
usalyt mcp init --client antigravity --yes  # writes/merges mcp_config.json
usalyt mcp init --client cursor --dry-run   # preview merged JSON without writing to disk
usalyt mcp init --client claude --yes --cwd ./apps/web
```

Flags:

| Flag                | Description                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------- |
| `--client <client>` | Target MCP client: `antigravity`, `claude`, `cursor`, `vscode`, or `zed` (default `claude`) |
| `--yes`, `-y`       | Accept the default client (`claude`) without prompting.                                     |
| `--dry-run`         | Preview the merged JSON configuration without modifying disk.                               |
| `--cwd <dir>`       | Target project directory (defaults to the current working directory).                       |

## Exit status

- `0`: the command completed as requested (including `diff` without `--exit-code`
  and `doctor` with zero `fail` diagnostics).
- non-zero: invalid usage, an unknown item or client, a missing registry, a
  write conflict without `--overwrite`, an unsafe path or symlink destination, a
  failed dependency installation, `diff --exit-code` with changes/missing files,
  or `doctor` with failing checks.

Failures are reported on stderr. Rejected `add`, `init`, `theme apply`, and
`mcp init` requests do not write partial files.

## Registry resolution

The CLI resolves `@usalyt/registry/registry.json` via Node package resolution
(`createRequire(import.meta.url).resolve(...)`) and imports theme presets from
`@usalyt/registry/theme-presets`. If the packaged registry cannot be found, the
command exits non-zero with an actionable message instead of silently using an
empty catalog.

## License

`@usalyt/cli` is licensed `MIT`; the full text is in `LICENSE`. The package
ships the TypeScript source and build configuration needed to rebuild the
executable. Third-party dependency licenses are recorded in
`THIRD_PARTY_NOTICES.md`. The commercial Berkeley Mono font is not bundled.

See `CHANGELOG.md` for the maintained release history.

## Development

```bash
pnpm --filter @usalyt/cli build
node --test packages/cli/tests/*.test.mjs
```

Tests run the built `dist/index.mjs` against isolated consumer directories and
never access the network or install real npm packages.

## Package layout

```text
packages/cli/
├── src/
│   ├── commands/       # init, add, diff, list, search, view, doctor, theme, mcp
│   ├── lib/            # config, diff, imports, install, mcp, output, paths, project, registry, theme
│   └── index.ts        # executable entry point (dist/index.mjs)
├── tests/              # node --test public-interface tests
├── dist/               # built executable
├── tsdown.config.ts
├── LICENSE
├── NOTICE
├── THIRD_PARTY_NOTICES.md
├── CHANGELOG.md
└── README.md
```
