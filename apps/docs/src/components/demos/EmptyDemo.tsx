import * as React from "react";
import { Inbox } from "lucide-react";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@usalyt/ui";

export function EmptyDemo() {
  return (
    <Empty className="w-full max-w-md border border-dashed border-border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox className="h-5 w-5" />
        </EmptyMedia>
        <EmptyTitle>No telemetry streams</EmptyTitle>
        <EmptyDescription>
          Connect a workspace source or install a preset block to start observing live signals.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">Create stream</Button>
      </EmptyContent>
    </Empty>
  );
}
