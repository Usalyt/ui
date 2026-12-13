import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronRight, ShieldCheck, Webhook } from "lucide-react";
import { Badge } from "../badge";
import { Button } from "../button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "./item";

const meta: Meta<typeof Item> = {
  title: "Primitives/Item",
  component: Item,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ItemGroup className="w-full max-w-lg rounded-lg border border-border bg-card">
      <Item>
        <ItemMedia variant="icon">
          <Webhook aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            Deployment Webhooks
            <Badge variant="pulse-green">Active</Badge>
          </ItemTitle>
          <ItemDescription>
            Receive signed JSON payloads whenever a production build completes.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm" variant="outline">
            Manage
          </Button>
        </ItemActions>
      </Item>
      <ItemSeparator />
      <Item>
        <ItemMedia variant="icon">
          <ShieldCheck aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Hardware Security Keys</ItemTitle>
          <ItemDescription>
            Enforce WebAuthn passkeys for all workspace maintainers.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
        </ItemActions>
        <ItemFooter>
          <span>2 keys registered</span>
          <span className="font-mono">FIDO2</span>
        </ItemFooter>
      </Item>
    </ItemGroup>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="w-full max-w-lg space-y-3">
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>Outline Item</ItemTitle>
          <ItemDescription>Card-framed standalone row with hairline border.</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted" size="sm">
        <ItemContent>
          <ItemTitle>Muted Compact Item</ItemTitle>
          <ItemDescription>Subtle inset surface for grouped secondary lists.</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};
