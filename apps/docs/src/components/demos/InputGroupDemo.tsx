import * as React from "react";
import { Globe, Search } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@usalyt/ui";

export function InputGroupDemo() {
  const [query, setQuery] = React.useState("");

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <Search className="h-4 w-4 text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 112 registry items..."
          aria-label="Search registry"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton variant="secondary" size="xs" onClick={() => setQuery("")}>
            Clear
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupAddon align="inline-start">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput defaultValue="usalyt.dev" aria-label="Workspace domain" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.app</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
