"use client";

import * as React from "react";
import { Bot, Sparkles, Trash2 } from "lucide-react";
import { cn } from "../../lib/utils";
import {
  AgentTrace,
  AgentTraceContent,
  AgentTraceHeader,
  AgentTraceStep,
  AgentTraceToolCall,
} from "../../components/agent-trace";
import { Avatar, AvatarFallback } from "../../components/avatar";
import { Badge } from "../../components/badge";
import { Button } from "../../components/button";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
} from "../../components/code-block";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../components/empty";
import { LedIndicator } from "../../components/led-indicator";
import { NativeSelect, NativeSelectOption } from "../../components/native-select";
import {
  PromptInput,
  PromptInputAttachment,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputStatus,
} from "../../components/prompt-input";
import { SegmentedMeter } from "../../components/segmented-meter";
import { Separator } from "../../components/separator";

export interface AiChatTraceStep {
  id: string;
  title: string;
  duration: string;
  summary: string;
  toolName?: string;
  toolInput?: Record<string, unknown>;
  toolOutput?: Record<string, unknown>;
}

export interface AiChatCodeSnippet {
  filename: string;
  language: string;
  code: string;
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  trace?: {
    duration: string;
    steps: AiChatTraceStep[];
  };
  codeSnippet?: AiChatCodeSnippet;
}

export interface AiChatWorkspaceProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Workspace title displayed in the top instrument bar. */
  title?: string;
  /** Initial conversation messages. */
  initialMessages?: AiChatMessage[];
  /** Default selected model identifier. */
  defaultModel?: string;
  /** Callback fired whenever the operator submits a prompt. */
  onSendMessage?: (prompt: string, model: string) => void;
}

const DEFAULT_SNIPPET = `export function StatusTile() {
  return (
    <WidgetFrame surface="inverted" size="1x1">
      <DotMatrixDisplay glyph="clock" value=" 09:42" />
    </WidgetFrame>
  );
}`;

const INITIAL_MESSAGES: AiChatMessage[] = [
  {
    id: "msg-1",
    role: "user",
    content: "Scaffold an inverted Nothing-style status widget tile with a dot-matrix readout.",
    timestamp: "09:41",
  },
  {
    id: "msg-2",
    role: "assistant",
    content:
      "I inspected the Usalyt token registry and composed an inverted WidgetFrame paired with DotMatrixDisplay using semantic foreground and background tokens.",
    timestamp: "09:41",
    trace: {
      duration: "1.18s",
      steps: [
        {
          id: "step-1",
          title: "Inspect Usalyt design tokens and registry primitives",
          duration: "420ms",
          summary:
            "Verified WCAG AA contrast for inverted surface and dot-matrix SVG glyph scaling.",
          toolName: "get_design_tokens",
          toolInput: { preset: "nothing", surface: "inverted" },
          toolOutput: { contrastRatio: 16.4, status: "pass" },
        },
        {
          id: "step-2",
          title: "Generate copy-pasteable React component",
          duration: "760ms",
          summary: "Emitted semantic Tailwind v4 markup with accessible screen-reader readout.",
        },
      ],
    },
    codeSnippet: {
      filename: "widget-panel.tsx",
      language: "tsx",
      code: DEFAULT_SNIPPET,
    },
  },
];

export const AiChatWorkspace = React.forwardRef<HTMLDivElement, AiChatWorkspaceProps>(
  (
    {
      title = "Usalyt Agent Workspace",
      initialMessages = INITIAL_MESSAGES,
      defaultModel = "claude-sonnet-4",
      onSendMessage,
      className,
      ...props
    },
    ref,
  ) => {
    const [messages, setMessages] = React.useState<AiChatMessage[]>(initialMessages);
    const [model, setModel] = React.useState<string>(defaultModel);
    const [status, setStatus] = React.useState<PromptInputStatus>("ready");
    const [attachments, setAttachments] = React.useState([
      { id: "att-1", name: "theme.css", meta: "14 KB" },
    ]);
    const nextIdRef = React.useRef(1);

    const contextUsage = Math.min(96, 18 + messages.length * 14);

    const handleSubmit = (prompt: string) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;

      onSendMessage?.(trimmed, model);

      const seq = nextIdRef.current++;

      const userMessage: AiChatMessage = {
        id: `user-${seq}`,
        role: "user",
        content: trimmed,
        timestamp: "Just now",
      };

      const assistantMessage: AiChatMessage = {
        id: `assistant-${seq}`,
        role: "assistant",
        content: `Analyzed "${trimmed}" with ${model}. Tokens and accessibility contracts verified cleanly.`,
        timestamp: "Just now",
        trace: {
          duration: "640ms",
          steps: [
            {
              id: `trace-${seq}`,
              title: `Execute workspace plan on ${model}`,
              duration: "640ms",
              summary: "Validated semantic tokens, reduced-motion safety, and ARIA structure.",
              toolName: "audit_contrast",
              toolInput: { prompt: trimmed },
              toolOutput: { passed: true },
            },
          ],
        },
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setStatus("ready");
    };

    return (
      <div
        ref={ref}
        data-slot="ai-chat-workspace"
        className={cn("@container w-full", className)}
        {...props}
      >
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-(--shadow-inset-hairline)">
          {/* Top instrument header */}
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary/40 px-4 py-3 @lg:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground">
                <Bot className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="m-0 truncate text-sm font-semibold tracking-tight text-foreground">
                    {title}
                  </h2>
                  <LedIndicator
                    tone={status === "streaming" ? "signal" : "success"}
                    state={status === "streaming" ? "pulse" : "steady"}
                    label={status === "streaming" ? "STREAMING" : "READY"}
                  />
                </div>
                <p className="m-0 font-mono text-[11px] text-muted-foreground">
                  MCP CONNECTED · ZERO-DRIFT MODE
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="hidden w-32 @2xl:block">
                <SegmentedMeter
                  value={contextUsage}
                  segments={10}
                  variant="blocks"
                  tone={contextUsage > 80 ? "warning" : "primary"}
                  aria-label="Context window usage"
                />
              </div>
              <div className="w-44">
                <NativeSelect
                  aria-label="Active model"
                  size="sm"
                  value={model}
                  onChange={(event) => setModel(event.target.value)}
                >
                  <NativeSelectOption value="claude-sonnet-4">claude-sonnet-4</NativeSelectOption>
                  <NativeSelectOption value="gpt-5-mini">gpt-5-mini</NativeSelectOption>
                  <NativeSelectOption value="usalyt-local-v2">usalyt-local-v2</NativeSelectOption>
                </NativeSelect>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMessages([])}
                aria-label="Clear session"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                <span className="hidden @sm:inline">Clear</span>
              </Button>
            </div>
          </header>

          {/* Conversation timeline */}
          <div
            data-slot="ai-chat-messages"
            className="flex min-h-[340px] flex-col gap-5 p-4 @lg:p-6"
          >
            {messages.length === 0 ? (
              <Empty className="my-4">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Sparkles className="size-5" aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>Workspace ready</EmptyTitle>
                  <EmptyDescription>
                    Send a prompt to inspect design tokens, audit accessibility, or scaffold UI
                    blocks.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button variant="outline" size="sm" onClick={() => setMessages(INITIAL_MESSAGES)}>
                    Load sample session
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              messages.map((message) => (
                <article
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "flex-row-reverse" : "flex-row",
                  )}
                >
                  <Avatar size="sm" className="mt-0.5 shrink-0">
                    <AvatarFallback>{message.role === "user" ? "OP" : "AI"}</AvatarFallback>
                  </Avatar>

                  <div
                    className={cn(
                      "flex min-w-0 max-w-2xl flex-1 flex-col gap-3",
                      message.role === "user" && "items-end",
                    )}
                  >
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      <span>{message.role === "user" ? "Operator" : model}</span>
                      <span>·</span>
                      <span>{message.timestamp}</span>
                    </div>

                    <div
                      className={cn(
                        "rounded-xl border px-4 py-3 text-sm leading-relaxed",
                        message.role === "user"
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-field text-foreground",
                      )}
                    >
                      {message.content}
                    </div>

                    {message.trace ? (
                      <AgentTrace className="w-full">
                        <AgentTraceHeader
                          title="Execution trace"
                          status="complete"
                          duration={message.trace.duration}
                          stepCount={message.trace.steps.length}
                        />
                        {message.trace.steps.map((step, index) => (
                          <AgentTraceStep
                            key={step.id}
                            title={step.title}
                            status="complete"
                            duration={step.duration}
                            defaultOpen={index === 0}
                          >
                            <AgentTraceContent>
                              <p className="m-0">{step.summary}</p>
                              {step.toolName ? (
                                <AgentTraceToolCall
                                  name={step.toolName}
                                  status="complete"
                                  duration={step.duration}
                                  input={step.toolInput}
                                  output={step.toolOutput}
                                />
                              ) : null}
                            </AgentTraceContent>
                          </AgentTraceStep>
                        ))}
                      </AgentTrace>
                    ) : null}

                    {message.codeSnippet ? (
                      <CodeBlock
                        code={message.codeSnippet.code}
                        language={message.codeSnippet.language}
                        showLineNumbers
                        className="w-full"
                      >
                        <CodeBlockHeader filename={message.codeSnippet.filename}>
                          <CodeBlockCopyButton />
                        </CodeBlockHeader>
                        <CodeBlockContent />
                      </CodeBlock>
                    ) : null}
                  </div>
                </article>
              ))
            )}
          </div>

          <Separator />

          {/* Prompt Composer */}
          <div className="bg-secondary/25 p-4 @lg:p-5">
            <PromptInput status={status} onSubmit={handleSubmit} onStop={() => setStatus("ready")}>
              {attachments.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 px-3.5 pt-3">
                  {attachments.map((file) => (
                    <PromptInputAttachment
                      key={file.id}
                      name={file.name}
                      meta={file.meta}
                      onRemove={() =>
                        setAttachments((prev) => prev.filter((item) => item.id !== file.id))
                      }
                    />
                  ))}
                </div>
              ) : null}
              <PromptInputTextarea
                aria-label="Workspace prompt"
                placeholder="Ask the workspace agent to build, audit, or refactor..."
              />
              <PromptInputToolbar>
                <PromptInputTools>
                  <Badge variant="neutral" className="font-mono text-[10px]">
                    {model}
                  </Badge>
                  <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                    CTX {contextUsage}%
                  </span>
                </PromptInputTools>
                <PromptInputSubmit />
              </PromptInputToolbar>
            </PromptInput>
          </div>
        </div>
      </div>
    );
  },
);
AiChatWorkspace.displayName = "AiChatWorkspace";
