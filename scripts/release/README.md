# Usalyt release operations

These scripts prepare and publish the fixed Usalyt package group. Release versioning and changelogs are automated with [Release Please](https://github.com/googleapis/release-please-action) (`release-please-config.json` + `.release-please-manifest.json`), using the `linked-versions` plugin so the workspace root and all six public packages always move together.

## Local pre-release gate

From the repository root:

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm type-check
pnpm test:registry
pnpm test:cli
pnpm test:mcp
pnpm test:configs
pnpm build:registry && pnpm --filter @usalyt/registry check
pnpm --filter @usalyt/ui verify:artifacts:strict
pnpm pack:public
pnpm test:installed
```

`pack:public` writes tarballs and `pack-report.json` under `odd/artifacts/usalyt-npm-release/`. Its license gate requires `MIT` for all six public packages; missing, unknown, or arbitrary licenses fail. `test:installed` writes consumers and `installed-evidence.json` there. Review both before publishing.

## Workflow

`.github/workflows/usalyt-release.yml` runs in two modes:

1. **Automated release (`push` to `main`)**: `googleapis/release-please-action@v4` reads Conventional Commits and opens or updates a single linked Release PR that bumps all six public packages, the root manifest, and every `CHANGELOG.md`. Merging that Release PR creates the GitHub Releases/tags (`releases_created == 'true'`) and automatically triggers the `release` job inside the protected `npm-release` environment.
2. **Manual dry-run / partial-release recovery (`workflow_dispatch`)**: skips Release Please and runs verification, packing, and `scripts/release/publish-public-packages.mjs`. Type `PUBLISH` only when `dry_run` is false.

The script:

- reads the release version from each package manifest instead of hardcoding it;
- validates all six expected names, public visibility, and one fixed version group before any registry query;
- queries and prints the exact manifest version for each package;
- skips any package whose exact version already exists;
- publishes only missing packages, in fixed order;
- stops on the first publish failure;
- never uses `--force`, never unpublishes, and never overwrites.

Run the release-script regression with:

```bash
node --test scripts/release/tests/publish-public-packages.test.mjs
```

The test copies the script and manifests into disposable fixtures under `odd/artifacts/usalyt-npm-release/correction-*`, uses a controlled `pnpm` stub, and never contacts the live registry. It includes a preserved pre-fix script fixture that reproduces the bumped-group false skip, then verifies the corrected script for a bumped group, the existing `0.0.1` skip path, a missing-version publish plan, and fail-before-query cases for mismatched versions, missing or misnamed manifests, private packages, and a missing publish token.

## npm prerequisites

- `@usalyt` scope ownership and name availability are external prerequisites. This repository does not create or reserve them.
- 2FA on every publishing account.
- A granular token limited to the six packages and publish operations, stored only in the protected environment as `NODE_AUTH_TOKEN`.
- Required reviewers on the `npm-release` environment.
- Public package access is declared by `publishConfig.access: "public"` in every manifest.

## OIDC and provenance

The workflow requests `id-token: write` and supports `pnpm --provenance`, but npm trusted-publisher/OIDC compatibility with pnpm 10.2.0 is **not verified**. Validate it with a pre-release package before selecting `provenance: true`. Until then, the protected-environment token path is the baseline. Do not claim OIDC support from configuration alone.

## Recovery

If a release is partial:

1. Inspect which exact versions exist with `pnpm view <name>@<version> version`.
2. Rerun the workflow; existing versions are skipped.
3. If content must change, bump the fixed group (for example `0.0.2`), update every public changelog, and publish the new version.
4. Never delete, unpublish, or overwrite a published version as a recovery step.
