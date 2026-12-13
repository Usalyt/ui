import * as React from "react";
import { Cpu, ShieldCheck } from "lucide-react";
import {
  Badge,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@usalyt/ui";

export function ItemDemo() {
  return (
    <ItemGroup className="w-full max-w-lg rounded-xl border border-border bg-card">
      <Item>
        <ItemMedia variant="icon">
          <ShieldCheck className="h-4 w-4" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            WCAG Contrast Gate <Badge variant="pulse-green">Active</Badge>
          </ItemTitle>
          <ItemDescription>Verifies 4.5:1 ink contrast across both theme modes.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            Configure
          </Button>
        </ItemActions>
      </Item>
      <ItemSeparator />
      <Item>
        <ItemMedia variant="icon">
          <Cpu className="h-4 w-4" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Hardware Telemetry Bridge</ItemTitle>
          <ItemDescription>Streams sensor cadence at 250ms intervals.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="sm">
            Inspect
          </Button>
        </ItemActions>
      </Item>
    </ItemGroup>
  );
}
