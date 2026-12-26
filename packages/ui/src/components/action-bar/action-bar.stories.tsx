import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Archive, Download, Trash2 } from "lucide-react";
import { Button } from "../button";
import {
  ActionBar,
  ActionBarActions,
  ActionBarClose,
  ActionBarSelection,
  ActionBarSeparator,
} from "./action-bar";

const meta: Meta<typeof ActionBar> = {
  title: "Primitives/ActionBar",
  component: ActionBar,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [open, setOpen] = React.useState(true);

    return (
      <div className="flex min-h-36 flex-col items-center justify-center gap-4">
        {!open ? (
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Select 4 rows
          </Button>
        ) : null}
        <ActionBar open={open} onOpenChange={setOpen} floating={false}>
          <ActionBarSelection count={4} />
          <ActionBarSeparator />
          <ActionBarActions>
            <Button size="sm" variant="ghost" className="h-7 rounded-full px-2.5 text-xs">
              <Download className="size-3.5" aria-hidden="true" />
              Export
            </Button>
            <Button size="sm" variant="ghost" className="h-7 rounded-full px-2.5 text-xs">
              <Archive className="size-3.5" aria-hidden="true" />
              Archive
            </Button>
            <Button size="sm" variant="destructive" className="h-7 rounded-full px-2.5 text-xs">
              <Trash2 className="size-3.5" aria-hidden="true" />
              Delete
            </Button>
          </ActionBarActions>
          <ActionBarSeparator />
          <ActionBarClose />
        </ActionBar>
      </div>
    );
  },
};
