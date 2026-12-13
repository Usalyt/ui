import React, { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CodeBlock, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader } from "./code-block";

describe("CodeBlock Primitive Component", () => {
  it("renders header metadata, line numbers, highlighted tokens, and copies code", async () => {
    const user = userEvent.setup();
    const writeTextSpy = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const snippet = [
      "// Braun accent token",
      'const accent = "#f2541b";',
      "const token = --color-primary;",
    ].join("\n");

    render(
      <CodeBlock code={snippet} language="ts" showLineNumbers>
        <CodeBlockHeader filename="tokens.ts" language="ts">
          <CodeBlockCopyButton />
        </CodeBlockHeader>
        <CodeBlockContent />
      </CodeBlock>,
    );

    expect(screen.getByText("tokens.ts")).toBeInTheDocument();
    expect(screen.getByText("ts")).toBeInTheDocument();
    expect(screen.getByText("// Braun accent token")).toBeInTheDocument();
    expect(screen.getByText("--color-primary")).toBeInTheDocument();
    expect(screen.getByText("1")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("3")).toHaveAttribute("aria-hidden", "true");

    const copyBtn = screen.getByRole("button", { name: /copy to clipboard/i });
    await user.click(copyBtn);

    await waitFor(() => {
      expect(writeTextSpy).toHaveBeenCalledWith(snippet);
      expect(screen.getByRole("button", { name: /copied to clipboard/i })).toBeInTheDocument();
    });
  });

  it("supports raw unhighlighted mode and ref forwarding", () => {
    const ref = createRef<HTMLDivElement>();
    const rawCode = "const raw = true;\n// keep raw";

    render(
      <CodeBlock ref={ref} code={rawCode} highlight={false}>
        <CodeBlockContent data-testid="code-content" />
      </CodeBlock>,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    const content = screen.getByTestId("code-content");
    expect(content).toHaveTextContent("const raw = true;");
    expect(content.querySelector("[data-token]")).toBeNull();
  });

  it("escapes HTML payloads safely without injecting DOM nodes (XSS regression)", () => {
    const payload = "<img src=x onerror=alert(1)>";
    const { container } = render(
      <CodeBlock code={payload} language="html">
        <CodeBlockContent data-testid="xss-content" />
      </CodeBlock>,
    );

    expect(screen.getByTestId("xss-content")).toHaveTextContent(payload);
    expect(container.querySelectorAll("img")).toHaveLength(0);
  });
});
