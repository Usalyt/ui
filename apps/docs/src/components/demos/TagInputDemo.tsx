import * as React from "react";
import { TagInput } from "@usalyt/ui";

export function TagInputDemo() {
  const [tags, setTags] = React.useState<string[]>(["base-ui", "tailwind-v4", "nothing-os"]);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <TagInput
        value={tags}
        onValueChange={setTags}
        placeholder="Add tag and press Enter..."
        maxTags={6}
        aria-label="Component tags"
      />
      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        {tags.length} / 6 tags
      </span>
    </div>
  );
}
