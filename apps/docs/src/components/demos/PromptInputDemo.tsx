import * as React from "react";
import { Paperclip } from "lucide-react";
import {
  Button,
  PromptInput,
  PromptInputAttachment,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@usalyt/ui";

export function PromptInputDemo() {
  const [lastPrompt, setLastPrompt] = React.useState<string | null>(null);
  const [hasAttachment, setHasAttachment] = React.useState(true);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <PromptInput
        clearOnSubmit
        onSubmit={(value) => {
          if (value.trim()) setLastPrompt(value.trim());
        }}
      >
        {hasAttachment && (
          <div className="flex flex-wrap gap-2 px-3 pt-3">
            <PromptInputAttachment
              name="usalyt-theme.css"
              meta="2.4 KB"
              onRemove={() => setHasAttachment(false)}
            />
          </div>
        )}
        <PromptInputTextarea
          placeholder="Ask Usalyt MCP to generate a telemetry screen..."
          aria-label="Prompt message"
        />
        <PromptInputToolbar>
          <PromptInputTools>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 px-2 text-xs"
              onClick={() => setHasAttachment(true)}
            >
              <Paperclip className="h-3.5 w-3.5" />
              Attach
            </Button>
          </PromptInputTools>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>

      {lastPrompt && (
        <p className="m-0 font-mono text-xs text-muted-foreground">Submitted: {lastPrompt}</p>
      )}
    </div>
  );
}
