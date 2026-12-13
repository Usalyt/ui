import * as React from "react";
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
} from "@usalyt/ui";

const PRESETS = [
  "Graphite (Default)",
  "Nothing",
  "Linear Craft",
  "Minimal Light",
  "Console Dense",
  "Editorial Stone",
];

export function AutocompleteDemo() {
  return (
    <div className="w-full max-w-xs">
      <Autocomplete items={PRESETS}>
        <div className="relative flex items-center gap-1">
          <AutocompleteInput
            placeholder="Search theme preset..."
            aria-label="Search theme preset"
          />
          <AutocompleteClear />
          <AutocompleteTrigger />
        </div>
        <AutocompletePortal>
          <AutocompletePositioner>
            <AutocompletePopup>
              <AutocompleteEmpty>No presets found.</AutocompleteEmpty>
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
  );
}
