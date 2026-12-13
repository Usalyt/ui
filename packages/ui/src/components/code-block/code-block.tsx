"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Badge } from "../badge";
import { CopyButton, type CopyButtonProps } from "../copy-button";

interface CodeBlockContextValue {
  code: string;
  language?: string;
  showLineNumbers: boolean;
  highlight: boolean;
}

const CodeBlockContext = React.createContext<CodeBlockContextValue>({
  code: "",
  language: undefined,
  showLineNumbers: false,
  highlight: true,
});

export interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  code?: string;
  language?: string;
  showLineNumbers?: boolean;
  /** Enables lightweight zero-dependency syntax highlighting. Set false for raw mode. */
  highlight?: boolean;
}

export const CodeBlock = React.forwardRef<HTMLDivElement, CodeBlockProps>(
  (
    {
      className,
      code = "",
      language,
      showLineNumbers = false,
      highlight = true,
      children,
      ...props
    },
    ref,
  ) => {
    const contextValue = React.useMemo(
      () => ({ code, language, showLineNumbers, highlight }),
      [code, language, showLineNumbers, highlight],
    );

    return (
      <CodeBlockContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-slot="code-block"
          data-language={language}
          className={cn(
            "box-border overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-(--shadow-inset-hairline)",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </CodeBlockContext.Provider>
    );
  },
);
CodeBlock.displayName = "CodeBlock";

export interface CodeBlockHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  filename?: string;
  language?: string;
}

export const CodeBlockHeader = React.forwardRef<HTMLDivElement, CodeBlockHeaderProps>(
  ({ className, filename, language, children, ...props }, ref) => {
    const context = React.useContext(CodeBlockContext);
    const resolvedLanguage = language ?? context.language;

    return (
      <div
        ref={ref}
        data-slot="code-block-header"
        className={cn(
          "flex items-center justify-between gap-3 border-b border-border bg-secondary/50 px-3.5 py-2",
          className,
        )}
        {...props}
      >
        <div className="flex min-w-0 items-center gap-2">
          {filename ? (
            <span className="truncate font-mono text-xs font-medium text-foreground">
              {filename}
            </span>
          ) : null}
          {resolvedLanguage ? (
            <Badge variant="neutral" className="px-1.5 py-0 font-mono text-[10px] uppercase">
              {resolvedLanguage}
            </Badge>
          ) : null}
        </div>
        {children ? <div className="flex shrink-0 items-center gap-1.5">{children}</div> : null}
      </div>
    );
  },
);
CodeBlockHeader.displayName = "CodeBlockHeader";

type TokenKind = "comment" | "string" | "css-var" | "hex" | "keyword" | "number" | "plain";

interface CodeToken {
  kind: TokenKind;
  value: string;
}

const KEYWORD_SET = new Set([
  "import",
  "export",
  "from",
  "const",
  "let",
  "var",
  "function",
  "return",
  "async",
  "await",
  "type",
  "interface",
  "extends",
  "implements",
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "default",
  "new",
  "try",
  "catch",
  "throw",
  "true",
  "false",
  "null",
  "undefined",
  "class",
  "as",
  "readonly",
]);

const TOKEN_PATTERN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(--[a-zA-Z0-9-]+)|(#[0-9a-fA-F]{3,8}\b)|(@[a-zA-Z-]+|\b[a-zA-Z_][a-zA-Z0-9_]*\b)|(\b\d+(?:\.\d+)?(?:px|rem|em|ms|s|%)?\b)/g;

const HEX_LITERAL_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function tokenizeLine(line: string, language?: string): CodeToken[] {
  const isHashCommentLang =
    language !== undefined && /^(?:sh|bash|zsh|shell|yaml|yml|python|py|toml)$/i.test(language);

  if (isHashCommentLang && line.trimStart().startsWith("#")) {
    return [{ kind: "comment", value: line }];
  }

  const tokens: CodeToken[] = [];
  let cursor = 0;

  TOKEN_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_PATTERN.exec(line)) !== null) {
    if (match.index > cursor) {
      tokens.push({ kind: "plain", value: line.slice(cursor, match.index) });
    }

    const [full, comment, str, cssVar, hex, ident, num] = match;
    if (comment) {
      tokens.push({ kind: "comment", value: full });
    } else if (str) {
      tokens.push({ kind: "string", value: full });
    } else if (cssVar) {
      tokens.push({ kind: "css-var", value: full });
    } else if (hex && HEX_LITERAL_PATTERN.test(hex)) {
      tokens.push({ kind: "hex", value: full });
    } else if (ident) {
      if (ident.startsWith("@") || KEYWORD_SET.has(ident)) {
        tokens.push({ kind: "keyword", value: full });
      } else {
        tokens.push({ kind: "plain", value: full });
      }
    } else if (num) {
      tokens.push({ kind: "number", value: full });
    } else {
      tokens.push({ kind: "plain", value: full });
    }

    cursor = match.index + full.length;
  }

  if (cursor < line.length) {
    tokens.push({ kind: "plain", value: line.slice(cursor) });
  }

  return tokens;
}

function renderToken(token: CodeToken, key: number): React.ReactNode {
  switch (token.kind) {
    case "comment":
      return (
        <span key={key} data-token="comment" className="italic text-muted-foreground">
          {token.value}
        </span>
      );
    case "string": {
      const inner = token.value.slice(1, -1);
      if (HEX_LITERAL_PATTERN.test(inner)) {
        return (
          <span key={key} data-token="string" className="text-pulse-green-foreground">
            {token.value[0]}
            <span
              aria-hidden="true"
              className="mr-1 inline-block size-2.5 rounded-[2px] border border-border align-middle"
              style={{ backgroundColor: inner }}
            />
            {inner}
            {token.value[token.value.length - 1]}
          </span>
        );
      }
      return (
        <span key={key} data-token="string" className="text-pulse-green-foreground">
          {token.value}
        </span>
      );
    }
    case "css-var":
      return (
        <span key={key} data-token="css-var" className="text-signal-teal-foreground">
          {token.value}
        </span>
      );
    case "hex":
      return (
        <span key={key} data-token="hex" className="text-foreground">
          <span
            aria-hidden="true"
            className="mr-1 inline-block size-2.5 rounded-[2px] border border-border align-middle"
            style={{ backgroundColor: token.value }}
          />
          {token.value}
        </span>
      );
    case "keyword":
      return (
        <span key={key} data-token="keyword" className="font-medium text-iris-violet-foreground">
          {token.value}
        </span>
      );
    case "number":
      return (
        <span key={key} data-token="number" className="text-amber-signal-foreground">
          {token.value}
        </span>
      );
    default:
      return <React.Fragment key={key}>{token.value}</React.Fragment>;
  }
}

export interface CodeBlockContentProps extends React.HTMLAttributes<HTMLPreElement> {
  code?: string;
  language?: string;
  showLineNumbers?: boolean;
  highlight?: boolean;
}

export const CodeBlockContent = React.forwardRef<HTMLPreElement, CodeBlockContentProps>(
  ({ className, code, language, showLineNumbers, highlight, children, ...props }, ref) => {
    const context = React.useContext(CodeBlockContext);
    const resolvedCode = code ?? (typeof children === "string" ? children : context.code);
    const resolvedLanguage = language ?? context.language;
    const resolvedLineNumbers = showLineNumbers ?? context.showLineNumbers;
    const resolvedHighlight = highlight ?? context.highlight;

    const lines = React.useMemo(() => resolvedCode.split("\n"), [resolvedCode]);

    return (
      <pre
        ref={ref}
        data-slot="code-block-content"
        className={cn(
          "m-0 overflow-x-auto bg-field p-4 font-mono text-xs leading-relaxed text-foreground",
          className,
        )}
        {...props}
      >
        <code className="block min-w-full">
          {children !== undefined && typeof children !== "string"
            ? children
            : lines.map((line, lineIndex) => (
                <span key={lineIndex} className="flex min-h-[1.5em]">
                  {resolvedLineNumbers ? (
                    <span
                      aria-hidden="true"
                      className="mr-4 inline-block w-7 shrink-0 select-none text-right tabular-nums text-muted-foreground/60"
                    >
                      {lineIndex + 1}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1 whitespace-pre">
                    {resolvedHighlight
                      ? tokenizeLine(line, resolvedLanguage).map((token, tokenIndex) =>
                          renderToken(token, tokenIndex),
                        )
                      : line}
                  </span>
                </span>
              ))}
        </code>
      </pre>
    );
  },
);
CodeBlockContent.displayName = "CodeBlockContent";

export interface CodeBlockCopyButtonProps extends Omit<CopyButtonProps, "value"> {
  value?: string;
}

export const CodeBlockCopyButton = React.forwardRef<HTMLButtonElement, CodeBlockCopyButtonProps>(
  ({ value, className, ...props }, ref) => {
    const context = React.useContext(CodeBlockContext);
    const resolvedValue = value ?? context.code;

    return (
      <CopyButton
        ref={ref}
        data-slot="code-block-copy-button"
        value={resolvedValue}
        className={cn("h-7 w-7", className)}
        {...props}
      />
    );
  },
);
CodeBlockCopyButton.displayName = "CodeBlockCopyButton";
