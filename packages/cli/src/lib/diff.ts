export type DiffOpType = "equal" | "del" | "add";

export interface DiffLine {
  type: DiffOpType;
  text: string;
}

export interface UnifiedHunk {
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  header: string;
  lines: string[];
}

export interface UnifiedDiffResult {
  hunks: UnifiedHunk[];
  additions: number;
  deletions: number;
  lines: string[];
  patch: string;
}

const MAX_MYERS_DEPTH = 2500;

function splitLines(text: string): { lines: string[]; trailingNewline: boolean } {
  if (text === "") {
    return { lines: [], trailingNewline: false };
  }
  const normalized = text.replace(/\r\n/g, "\n");
  const trailingNewline = normalized.endsWith("\n");
  const lines = normalized.split("\n");
  if (trailingNewline) {
    lines.pop();
  }
  return { lines, trailingNewline };
}

/**
 * Compute an exact shortest edit script via Eugene Myers' O(ND) algorithm on
 * the differing interior slice after trimming common prefix and suffix.
 */
function myersDiff(a: string[], b: string[]): DiffLine[] {
  let prefixLen = 0;
  const minLen = Math.min(a.length, b.length);
  while (prefixLen < minLen && a[prefixLen] === b[prefixLen]) {
    prefixLen += 1;
  }

  let suffixLen = 0;
  while (
    suffixLen < minLen - prefixLen &&
    a[a.length - 1 - suffixLen] === b[b.length - 1 - suffixLen]
  ) {
    suffixLen += 1;
  }

  const prefix: DiffLine[] = a
    .slice(0, prefixLen)
    .map((text) => ({ type: "equal" as const, text }));
  const suffix: DiffLine[] =
    suffixLen > 0
      ? a.slice(a.length - suffixLen).map((text) => ({ type: "equal" as const, text }))
      : [];

  const aMid = a.slice(prefixLen, a.length - suffixLen);
  const bMid = b.slice(prefixLen, b.length - suffixLen);

  const n = aMid.length;
  const m = bMid.length;

  if (n === 0 && m === 0) {
    return [...prefix, ...suffix];
  }
  if (n === 0) {
    return [...prefix, ...bMid.map((text) => ({ type: "add" as const, text })), ...suffix];
  }
  if (m === 0) {
    return [...prefix, ...aMid.map((text) => ({ type: "del" as const, text })), ...suffix];
  }

  const max = n + m;
  const depthLimit = Math.min(max, MAX_MYERS_DEPTH);
  const offset = depthLimit;
  const v = new Int32Array(2 * depthLimit + 1);
  const trace: Int32Array[] = [];

  let found = false;
  for (let d = 0; d <= depthLimit; d += 1) {
    for (let k = -d; k <= d; k += 2) {
      let x: number;
      if (k === -d || (k !== d && v[k - 1 + offset]! < v[k + 1 + offset]!)) {
        x = v[k + 1 + offset]!;
      } else {
        x = v[k - 1 + offset]! + 1;
      }
      let y = x - k;
      while (x < n && y < m && aMid[x] === bMid[y]) {
        x += 1;
        y += 1;
      }
      v[k + offset] = x;
      if (x >= n && y >= m) {
        trace.push(v.slice());
        found = true;
        break;
      }
    }
    if (found) {
      break;
    }
    trace.push(v.slice());
  }

  if (!found) {
    // Fallback for extremely divergent large files beyond Myers depth budget.
    return [
      ...prefix,
      ...aMid.map((text) => ({ type: "del" as const, text })),
      ...bMid.map((text) => ({ type: "add" as const, text })),
      ...suffix,
    ];
  }

  const middleReversed: DiffLine[] = [];
  let x = n;
  let y = m;

  for (let d = trace.length - 1; d > 0; d -= 1) {
    const vPrev = trace[d - 1]!;
    const k = x - y;
    const prevK =
      k === -d || (k !== d && vPrev[k - 1 + offset]! < vPrev[k + 1 + offset]!) ? k + 1 : k - 1;
    const prevX = vPrev[prevK + offset]!;
    const prevY = prevX - prevK;

    while (x > prevX && y > prevY) {
      middleReversed.push({ type: "equal", text: aMid[x - 1]! });
      x -= 1;
      y -= 1;
    }

    if (x === prevX) {
      middleReversed.push({ type: "add", text: bMid[y - 1]! });
      y -= 1;
    } else {
      middleReversed.push({ type: "del", text: aMid[x - 1]! });
      x -= 1;
    }
  }

  while (x > 0 && y > 0) {
    middleReversed.push({ type: "equal", text: aMid[x - 1]! });
    x -= 1;
    y -= 1;
  }

  middleReversed.reverse();
  return [...prefix, ...middleReversed, ...suffix];
}

/**
 * Compute a unified diff with `@@ -a,b +c,d @@` hunk headers and context lines
 * comparing `localText` (`-`) against `registryText` (`+`).
 */
export function computeUnifiedDiff(
  localText: string,
  registryText: string,
  options: { filePath?: string; contextLines?: number } = {},
): UnifiedDiffResult {
  const { filePath = "file", contextLines = 3 } = options;
  const local = splitLines(localText);
  const registry = splitLines(registryText);

  const ops = myersDiff(local.lines, registry.lines);

  let additions = 0;
  let deletions = 0;

  interface IndexedOp {
    op: DiffLine;
    oldLine: number;
    newLine: number;
  }

  const indexed: IndexedOp[] = [];
  let oldLine = 1;
  let newLine = 1;
  for (const op of ops) {
    indexed.push({ op, oldLine, newLine });
    if (op.type === "equal") {
      oldLine += 1;
      newLine += 1;
    } else if (op.type === "del") {
      deletions += 1;
      oldLine += 1;
    } else {
      additions += 1;
      newLine += 1;
    }
  }

  // Group changed indices into expanded context windows.
  const ranges: Array<{ start: number; end: number }> = [];
  for (let i = 0; i < indexed.length; i += 1) {
    if (indexed[i]!.op.type === "equal") continue;
    const start = Math.max(0, i - contextLines);
    const end = Math.min(indexed.length - 1, i + contextLines);
    const prev = ranges[ranges.length - 1];
    if (prev && start <= prev.end + 1) {
      prev.end = Math.max(prev.end, end);
    } else {
      ranges.push({ start, end });
    }
  }

  const hunks: UnifiedHunk[] = [];
  const allDiffLines: string[] = [];

  for (const range of ranges) {
    const slice = indexed.slice(range.start, range.end + 1);
    const first = slice[0]!;
    let oldCount = 0;
    let newCount = 0;
    const hunkLines: string[] = [];

    for (const entry of slice) {
      if (entry.op.type === "equal") {
        oldCount += 1;
        newCount += 1;
        hunkLines.push(` ${entry.op.text}`);
      } else if (entry.op.type === "del") {
        oldCount += 1;
        hunkLines.push(`-${entry.op.text}`);
      } else {
        newCount += 1;
        hunkLines.push(`+${entry.op.text}`);
      }
    }

    const oldStart = oldCount === 0 ? Math.max(0, first.oldLine - 1) : first.oldLine;
    const newStart = newCount === 0 ? Math.max(0, first.newLine - 1) : first.newLine;
    const header = `@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`;

    hunks.push({
      oldStart,
      oldCount,
      newStart,
      newCount,
      header,
      lines: hunkLines,
    });

    allDiffLines.push(header, ...hunkLines);
  }

  // Handle files whose only difference is trailing newline or CRLF line endings.
  if (hunks.length === 0 && localText !== registryText) {
    const lastLine = local.lines.length;
    const header = `@@ -${lastLine},0 +${lastLine},0 @@`;
    const note =
      local.trailingNewline !== registry.trailingNewline
        ? local.trailingNewline
          ? "\\ Trailing newline removed in registry"
          : "\\ No newline at end of local file"
        : "\\ Line ending difference (CRLF vs LF)";
    hunks.push({
      oldStart: lastLine,
      oldCount: 0,
      newStart: lastLine,
      newCount: 0,
      header,
      lines: [note],
    });
    allDiffLines.push(header, note);
  }

  const patch =
    hunks.length > 0 ? [`--- a/${filePath}`, `+++ b/${filePath}`, ...allDiffLines].join("\n") : "";

  return {
    hunks,
    additions,
    deletions,
    lines: allDiffLines,
    patch,
  };
}
