import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CodeBlock, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader } from "./code-block";

const meta: Meta<typeof CodeBlock> = {
  title: "Primitives/CodeBlock",
  component: CodeBlock,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

const SAMPLE_CSS = `/* Braun Signal Orange Theme */
@theme {
  --color-primary: #c83e0b;
  --color-surface-1: #ffffff;
  --radius: 6px;
}`;

const SAMPLE_TSX = `// Rapid UI composition
import { Button } from "@usalyt/ui/button";

export function DeployButton() {
  const accent = "#f2541b";
  return <Button data-accent={accent}>Deploy</Button>;
}`;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-2xl space-y-4">
      <CodeBlock code={SAMPLE_TSX} language="tsx" showLineNumbers>
        <CodeBlockHeader filename="deploy-button.tsx">
          <CodeBlockCopyButton />
        </CodeBlockHeader>
        <CodeBlockContent />
      </CodeBlock>

      <CodeBlock code={SAMPLE_CSS} language="css" showLineNumbers>
        <CodeBlockHeader filename="theme.css">
          <CodeBlockCopyButton />
        </CodeBlockHeader>
        <CodeBlockContent />
      </CodeBlock>
    </div>
  ),
};

export const RawMode: Story = {
  render: () => (
    <div className="w-full max-w-2xl">
      <CodeBlock code="pnpm dlx @usalyt/cli add code-block" language="bash" highlight={false}>
        <CodeBlockHeader filename="terminal">
          <CodeBlockCopyButton />
        </CodeBlockHeader>
        <CodeBlockContent />
      </CodeBlock>
    </div>
  ),
};
