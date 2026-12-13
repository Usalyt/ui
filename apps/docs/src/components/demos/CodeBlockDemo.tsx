import * as React from "react";
import { CodeBlock, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader } from "@usalyt/ui";

const SAMPLE_CODE = `import { WidgetFrame, DotMatrixDisplay } from "@usalyt/ui";

export function StatusWidget() {
  return (
    <WidgetFrame surface="inverted" border="stark" size="2x1">
      <DotMatrixDisplay value="98.4%" tone="primary" />
    </WidgetFrame>
  );
}`;

export function CodeBlockDemo() {
  return (
    <CodeBlock code={SAMPLE_CODE} language="tsx" showLineNumbers className="w-full max-w-xl">
      <CodeBlockHeader filename="StatusWidget.tsx" language="tsx">
        <CodeBlockCopyButton />
      </CodeBlockHeader>
      <CodeBlockContent />
    </CodeBlock>
  );
}
