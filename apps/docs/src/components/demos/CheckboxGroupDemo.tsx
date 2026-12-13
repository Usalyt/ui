import * as React from "react";
import { Checkbox, CheckboxGroup } from "@usalyt/ui";

const ALL_CHANNELS = ["deployments", "incidents", "security"];

export function CheckboxGroupDemo() {
  const [selected, setSelected] = React.useState<string[]>(["deployments", "security"]);

  return (
    <CheckboxGroup
      value={selected}
      onValueChange={setSelected}
      allValues={ALL_CHANNELS}
      aria-label="Notification channels"
      className="w-full max-w-xs"
    >
      <label
        htmlFor="demo-cb-all"
        className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground"
      >
        <Checkbox id="demo-cb-all" parent />
        <span>All channels</span>
      </label>
      <div className="ml-5 flex flex-col gap-2">
        {ALL_CHANNELS.map((channel) => {
          const inputId = `demo-cb-${channel}`;
          return (
            <label
              key={channel}
              htmlFor={inputId}
              className="flex cursor-pointer items-center gap-2.5 text-sm capitalize text-muted-foreground"
            >
              <Checkbox id={inputId} value={channel} />
              <span>{channel}</span>
            </label>
          );
        })}
      </div>
    </CheckboxGroup>
  );
}
