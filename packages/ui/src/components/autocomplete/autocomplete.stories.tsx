import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompletePortal,
  AutocompletePositioner,
  AutocompleteTrigger,
} from "./autocomplete";

const meta: Meta<typeof Autocomplete> = {
  title: "Primitives/Autocomplete",
  component: Autocomplete,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

const commands = [
  "Deploy Production",
  "Inspect Telemetry",
  "Run Diagnostics",
  "Open Theme Studio",
  "Export Design Tokens",
];

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-xs">
      <Autocomplete items={commands}>
        <div className="relative flex items-center gap-1">
          <AutocompleteInput placeholder="Type a command..." />
          <AutocompleteClear aria-label="Clear" />
          <AutocompleteTrigger aria-label="Toggle list" />
        </div>
        <AutocompletePortal>
          <AutocompletePositioner>
            <AutocompletePopup>
              <AutocompleteEmpty>No commands found.</AutocompleteEmpty>
              <AutocompleteList>
                {(item: string) => (
                  <AutocompleteItem key={item} value={item}>
                    {item}
                  </AutocompleteItem>
                )}
              </AutocompleteList>
            </AutocompletePopup>
          </AutocompletePositioner>
        </AutocompletePortal>
      </Autocomplete>
    </div>
  ),
};
