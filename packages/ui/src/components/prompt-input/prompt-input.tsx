"use client";

import * as React from "react";
import { ArrowUp, Paperclip, Square, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "../button";

export type PromptInputStatus = "ready" | "streaming" | "disabled";

interface PromptInputContextValue {
  value: string;
  setValue: (nextValue: string) => void;
  status: PromptInputStatus;
  disabled: boolean;
  onStop?: () => void;
  requestSubmit: () => void;
  setExternalTextRef: (text: string) => void;
}

const PromptInputContext = React.createContext<PromptInputContextValue>({
  value: "",
  setValue: () => {},
  status: "ready",
  disabled: false,
  requestSubmit: () => {},
  setExternalTextRef: () => {},
});

export interface PromptInputProps extends Omit<
  React.FormHTMLAttributes<HTMLFormElement>,
  "onSubmit"
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSubmit?: (value: string, event: React.FormEvent<HTMLFormElement>) => void;
  onStop?: () => void;
  status?: PromptInputStatus;
  disabled?: boolean;
  /** Clears uncontrolled input value after a successful submission. */
  clearOnSubmit?: boolean;
}

export const PromptInput = React.forwardRef<HTMLFormElement, PromptInputProps>(
  (
    {
      className,
      value,
      defaultValue = "",
      onValueChange,
      onSubmit,
      onStop,
      status = "ready",
      disabled = false,
      clearOnSubmit = true,
      children,
      ...props
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const formRef = React.useRef<HTMLFormElement | null>(null);
    const latestTextRef = React.useRef(value ?? defaultValue);

    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : internalValue;
    const isDisabled = disabled || status === "disabled";

    const setComposedRef = React.useCallback(
      (node: HTMLFormElement | null) => {
        formRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    const setExternalTextRef = React.useCallback((text: string) => {
      latestTextRef.current = text;
    }, []);

    const setValue = React.useCallback(
      (nextValue: string) => {
        latestTextRef.current = nextValue;
        if (!isControlled) {
          setInternalValue(nextValue);
        }
        onValueChange?.(nextValue);
      },
      [isControlled, onValueChange],
    );

    const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isDisabled || status === "streaming") return;

      const textToSubmit = isControlled ? value : latestTextRef.current;
      onSubmit?.(textToSubmit, event);

      if (!isControlled && clearOnSubmit) {
        latestTextRef.current = "";
        setInternalValue("");
      }
    };

    const requestSubmit = React.useCallback(() => {
      const form = formRef.current;
      if (!form) return;
      if (typeof form.requestSubmit === "function") {
        form.requestSubmit();
      } else {
        form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }
    }, []);

    const contextValue = React.useMemo(
      () => ({
        value: currentValue,
        setValue,
        status,
        disabled: isDisabled,
        onStop,
        requestSubmit,
        setExternalTextRef,
      }),
      [currentValue, setValue, status, isDisabled, onStop, requestSubmit, setExternalTextRef],
    );

    return (
      <PromptInputContext.Provider value={contextValue}>
        <form
          ref={setComposedRef}
          data-slot="prompt-input"
          data-status={status}
          onSubmit={handleFormSubmit}
          className={cn(
            "box-border flex w-full flex-col overflow-hidden rounded-xl border border-input bg-card text-card-foreground shadow-(--shadow-subtle-2) transition-[border-color,box-shadow] duration-150 ease-out motion-reduce:transition-none focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/25",
            isDisabled && "opacity-60",
            className,
          )}
          {...props}
        >
          {children}
        </form>
      </PromptInputContext.Provider>
    );
  },
);
PromptInput.displayName = "PromptInput";

export interface PromptInputTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Maximum auto-grow height in pixels. */
  maxHeight?: number;
  /** Submit the prompt when pressing Enter without Shift. */
  submitOnEnter?: boolean;
}

export const PromptInputTextarea = React.forwardRef<HTMLTextAreaElement, PromptInputTextareaProps>(
  (
    {
      className,
      value,
      onChange,
      onKeyDown,
      disabled,
      rows = 1,
      maxHeight = 200,
      submitOnEnter = true,
      placeholder = "Ask anything...",
      ...props
    },
    ref,
  ) => {
    const context = React.useContext(PromptInputContext);
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
    const isLocallyControlled = value !== undefined;
    const resolvedValue = isLocallyControlled ? value : context.value;
    const isDisabled = disabled ?? context.disabled;

    const adjustHeight = React.useCallback(
      (element: HTMLTextAreaElement | null) => {
        if (!element) return;
        element.style.height = "auto";
        const nextHeight = Math.min(element.scrollHeight, maxHeight);
        if (nextHeight > 0) {
          element.style.height = `${nextHeight}px`;
        }
      },
      [maxHeight],
    );

    const setComposedRef = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        textareaRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    React.useEffect(() => {
      adjustHeight(textareaRef.current);
      if (typeof resolvedValue === "string") {
        context.setExternalTextRef(resolvedValue);
      }
    }, [resolvedValue, adjustHeight, context]);

    const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      const next = event.target.value;
      context.setExternalTextRef(next);
      if (!isLocallyControlled) {
        context.setValue(next);
      }
      adjustHeight(event.currentTarget);
      onChange?.(event);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (
        submitOnEnter &&
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.nativeEvent.isComposing
      ) {
        event.preventDefault();
        context.requestSubmit();
      }
    };

    return (
      <textarea
        ref={setComposedRef}
        data-slot="prompt-input-textarea"
        rows={rows}
        value={resolvedValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={isDisabled}
        placeholder={placeholder}
        className={cn(
          "box-border min-h-12 w-full resize-none border-0 bg-transparent px-4 pt-3.5 pb-2.5 text-sm leading-relaxed text-foreground placeholder:text-fog focus-visible:outline-none disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      />
    );
  },
);
PromptInputTextarea.displayName = "PromptInputTextarea";

export interface PromptInputToolbarProps extends React.HTMLAttributes<HTMLDivElement> {}

export const PromptInputToolbar = React.forwardRef<HTMLDivElement, PromptInputToolbarProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="prompt-input-toolbar"
      className={cn(
        "flex items-center justify-between gap-2 border-t border-border/60 px-3 py-2",
        className,
      )}
      {...props}
    />
  ),
);
PromptInputToolbar.displayName = "PromptInputToolbar";

export interface PromptInputToolsProps extends React.HTMLAttributes<HTMLDivElement> {}

export const PromptInputTools = React.forwardRef<HTMLDivElement, PromptInputToolsProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="prompt-input-tools"
      className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)}
      {...props}
    />
  ),
);
PromptInputTools.displayName = "PromptInputTools";

export interface PromptInputSubmitProps extends ButtonProps {
  status?: PromptInputStatus;
  onStop?: () => void;
}

export const PromptInputSubmit = React.forwardRef<HTMLButtonElement, PromptInputSubmitProps>(
  (
    {
      className,
      status,
      onStop,
      disabled,
      variant,
      size = "icon",
      onClick,
      "aria-label": ariaLabel,
      children,
      ...props
    },
    ref,
  ) => {
    const context = React.useContext(PromptInputContext);
    const resolvedStatus = status ?? context.status;
    const isStreaming = resolvedStatus === "streaming";
    const isDisabled = disabled ?? (context.disabled || resolvedStatus === "disabled");
    const stopHandler = onStop ?? context.onStop;

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (isStreaming && !event.defaultPrevented) {
        stopHandler?.();
      }
    };

    return (
      <Button
        ref={ref}
        data-slot="prompt-input-submit"
        data-status={resolvedStatus}
        type={isStreaming ? "button" : "submit"}
        variant={variant ?? (isStreaming ? "secondary" : "default")}
        size={size}
        disabled={isStreaming ? false : isDisabled}
        aria-label={ariaLabel ?? (isStreaming ? "Stop generating" : "Send prompt")}
        onClick={handleClick}
        className={cn("size-8 shrink-0 rounded-lg", className)}
        {...props}
      >
        {children ??
          (isStreaming ? (
            <Square className="size-3.5 fill-current" aria-hidden="true" />
          ) : (
            <ArrowUp className="size-4" aria-hidden="true" />
          ))}
      </Button>
    );
  },
);
PromptInputSubmit.displayName = "PromptInputSubmit";

export interface PromptInputAttachmentProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  meta?: string;
  icon?: React.ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
}

export const PromptInputAttachment = React.forwardRef<HTMLDivElement, PromptInputAttachmentProps>(
  ({ className, name, meta, icon, onRemove, removeLabel, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="prompt-input-attachment"
      className={cn(
        "inline-flex max-w-56 items-center gap-1.5 rounded-md border border-border bg-secondary px-2 py-1 text-xs text-secondary-foreground",
        className,
      )}
      {...props}
    >
      <span className="shrink-0 text-muted-foreground" aria-hidden="true">
        {icon ?? <Paperclip className="size-3.5" />}
      </span>
      <span className="truncate font-medium">{name}</span>
      {meta ? (
        <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground">
          {meta}
        </span>
      ) : null}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? `Remove ${name}`}
          className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  ),
);
PromptInputAttachment.displayName = "PromptInputAttachment";
