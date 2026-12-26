"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

export interface TagInputProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  allowDuplicates?: boolean;
  delimiters?: string[];
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  validate?: (tag: string) => boolean;
  name?: string;
  id?: string;
  className?: string;
  inputClassName?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

export const TagInput = React.forwardRef<HTMLInputElement, TagInputProps>(
  (
    {
      value,
      defaultValue = [],
      onValueChange,
      placeholder = "Add tag...",
      maxTags,
      allowDuplicates = false,
      delimiters = ["Enter", ","],
      disabled = false,
      readOnly = false,
      invalid = false,
      validate,
      name,
      id,
      className,
      inputClassName,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    ref,
  ) => {
    const [internalTags, setInternalTags] = React.useState<string[]>(defaultValue);
    const [inputValue, setInputValue] = React.useState("");
    const innerInputRef = React.useRef<HTMLInputElement | null>(null);

    const isControlled = value !== undefined;
    const tags = isControlled ? value : internalTags;
    const isAtLimit = maxTags !== undefined && tags.length >= maxTags;

    const setComposedRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        innerInputRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    const updateTags = React.useCallback(
      (nextTags: string[]) => {
        if (!isControlled) {
          setInternalTags(nextTags);
        }
        onValueChange?.(nextTags);
      },
      [isControlled, onValueChange],
    );

    const addTag = React.useCallback(
      (raw: string): boolean => {
        if (disabled || readOnly) return false;
        const candidate = raw.trim();
        if (!candidate) return false;
        if (maxTags !== undefined && tags.length >= maxTags) return false;
        if (!allowDuplicates && tags.includes(candidate)) return false;
        if (validate && !validate(candidate)) return false;

        updateTags([...tags, candidate]);
        return true;
      },
      [disabled, readOnly, maxTags, tags, allowDuplicates, validate, updateTags],
    );

    const removeTagAt = React.useCallback(
      (index: number) => {
        if (disabled || readOnly) return;
        const nextTags = tags.filter((_, i) => i !== index);
        updateTags(nextTags);
      },
      [disabled, readOnly, tags, updateTags],
    );

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.nativeEvent.isComposing) return;

      if (delimiters.includes(event.key)) {
        event.preventDefault();
        if (addTag(inputValue)) {
          setInputValue("");
        } else if (!allowDuplicates && tags.includes(inputValue.trim())) {
          setInputValue("");
        }
        return;
      }

      if (event.key === "Backspace" && inputValue === "" && tags.length > 0) {
        event.preventDefault();
        removeTagAt(tags.length - 1);
      }
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      if (delimiters.includes(",") && next.includes(",")) {
        const parts = next.split(",");
        const trailing = parts.pop() ?? "";
        const accumulated = [...tags];
        let changed = false;

        for (const part of parts) {
          const candidate = part.trim();
          if (!candidate) continue;
          if (maxTags !== undefined && accumulated.length >= maxTags) break;
          if (!allowDuplicates && accumulated.includes(candidate)) continue;
          if (validate && !validate(candidate)) continue;
          accumulated.push(candidate);
          changed = true;
        }

        if (changed) {
          updateTags(accumulated);
        }
        setInputValue(trailing);
        return;
      }

      setInputValue(next);
    };

    const handleContainerMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget && !disabled) {
        event.preventDefault();
        innerInputRef.current?.focus();
      }
    };

    return (
      <div
        role="presentation"
        data-slot="tag-input"
        data-disabled={disabled ? "true" : undefined}
        data-at-limit={isAtLimit ? "true" : undefined}
        onMouseDown={handleContainerMouseDown}
        className={cn(
          "box-border flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-field px-2.5 py-1.5 text-sm text-foreground transition-[border-color,box-shadow,background-color] duration-150 ease-out motion-reduce:transition-none has-[:focus-visible]:border-ring has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-ring",
          invalid && "border-destructive ring-destructive",
          disabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        {tags.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            data-slot="tag-input-chip"
            className="inline-flex max-w-full items-center gap-1 rounded-sm border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
          >
            <span className="truncate">{tag}</span>
            <button
              type="button"
              disabled={disabled || readOnly}
              aria-label={`Remove ${tag}`}
              onClick={() => removeTagAt(index)}
              className="inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          ref={setComposedRef}
          id={id}
          type="text"
          value={inputValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={isAtLimit ? undefined : placeholder}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={invalid ? "true" : undefined}
          className={cn(
            "min-w-24 flex-1 border-0 bg-transparent px-1 py-0.5 text-sm text-foreground placeholder:text-fog focus-visible:outline-none disabled:cursor-not-allowed",
            inputClassName,
          )}
        />
        {name ? <input type="hidden" name={name} value={tags.join(",")} /> : null}
      </div>
    );
  },
);
TagInput.displayName = "TagInput";
