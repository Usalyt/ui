import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Globe, Paperclip } from "lucide-react";
import { Button } from "../button";
import {
  PromptInput,
  PromptInputAttachment,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputStatus,
} from "./prompt-input";

const meta: Meta<typeof PromptInput> = {
  title: "Primitives/PromptInput",
  component: PromptInput,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [status, setStatus] = React.useState<PromptInputStatus>("ready");
    const [attachments, setAttachments] = React.useState([
      { id: "1", name: "design-tokens.css", meta: "8 KB" },
    ]);

    return (
      <div className="w-full max-w-2xl">
        <PromptInput
          status={status}
          onSubmit={() => setStatus("streaming")}
          onStop={() => setStatus("ready")}
        >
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
            aria-label="Prompt composer"
            placeholder="Describe the interface you want to compose... (Enter to send, Shift+Enter for newline)"
          />
          <PromptInputToolbar>
            <PromptInputTools>
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-xs">
                <Paperclip className="size-3.5" aria-hidden="true" />
                Attach
              </Button>
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-xs">
                <Globe className="size-3.5" aria-hidden="true" />
                Web Search
              </Button>
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputToolbar>
        </PromptInput>
      </div>
    );
  },
};
