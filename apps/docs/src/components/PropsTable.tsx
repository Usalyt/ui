import React from "react";

export interface PropItem {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
}

interface PropsTableProps {
  props: PropItem[];
}

/**
 * Props reference table for component and block doc pages.
 * Sentence-case headers, generous cell padding, and token-driven contrast.
 */
export function PropsTable({ props }: PropsTableProps) {
  if (!props || props.length === 0) {
    return null;
  }

  return (
    <div className="not-content my-8 overflow-hidden rounded-2xl border border-border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-secondary/45">
              <th className="w-[20%] px-5 py-3.5 text-xs font-medium text-muted-foreground">
                Prop
              </th>
              <th className="w-[28%] px-5 py-3.5 text-xs font-medium text-muted-foreground">
                Type
              </th>
              <th className="w-[14%] px-5 py-3.5 text-xs font-medium text-muted-foreground">
                Default
              </th>
              <th className="w-[38%] px-5 py-3.5 text-xs font-medium text-muted-foreground">
                Description
              </th>
            </tr>
          </thead>
          <tbody>
            {props.map((p, idx) => (
              <tr
                key={p.name}
                className={`transition-colors duration-150 hover:bg-secondary/30 ${
                  idx === props.length - 1 ? "" : "border-b border-border/80"
                }`}
              >
                <td className="px-5 py-4 align-top font-mono text-xs text-foreground">
                  <code className="rounded-sm border border-border bg-secondary px-2 py-0.5 font-medium">
                    {p.name}
                  </code>
                </td>
                <td className="break-words px-5 py-4 align-top font-mono text-xs text-signal-teal-foreground">
                  <code>{p.type}</code>
                </td>
                <td className="px-5 py-4 align-top font-mono text-xs text-muted-foreground">
                  <code>{p.defaultValue || "—"}</code>
                </td>
                <td className="px-5 py-4 align-top text-sm leading-relaxed text-muted-foreground">
                  {p.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
