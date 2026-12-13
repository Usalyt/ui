import * as React from "react";
import { Archive, Trash2 } from "lucide-react";
import {
  ActionBar,
  ActionBarActions,
  ActionBarClose,
  ActionBarSelection,
  ActionBarSeparator,
  Button,
} from "@usalyt/ui";

export function ActionBarDemo() {
  const [selectedCount, setSelectedCount] = React.useState(3);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setSelectedCount((c) => c + 1)}>
          Select item
        </Button>
        {selectedCount === 0 && (
          <Button variant="secondary" size="sm" onClick={() => setSelectedCount(3)}>
            Restore selection
          </Button>
        )}
      </div>

      <ActionBar
        floating={false}
        open={selectedCount > 0}
        onOpenChange={(open) => {
          if (!open) setSelectedCount(0);
        }}
      >
        <ActionBarSelection count={selectedCount} />
        <ActionBarSeparator />
        <ActionBarActions>
          <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2.5 text-xs">
            <Archive className="h-3.5 w-3.5" />
            Archive
          </Button>
          <Button variant="destructive" size="sm" className="h-7 gap-1.5 px-2.5 text-xs">
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </ActionBarActions>
        <ActionBarSeparator />
        <ActionBarClose />
      </ActionBar>
    </div>
  );
}
