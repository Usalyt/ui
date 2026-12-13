import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LedIndicator } from "../led-indicator";
import { Ticker, TickerItem } from "./ticker";

const meta: Meta<typeof Ticker> = {
  title: "Primitives/Ticker",
  component: Ticker,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-3xl">
      <Ticker speed="normal" pauseOnHover>
        <TickerItem>
          <LedIndicator tone="success" size="xs" />
          CLUSTER US-EAST · 99.99%
        </TickerItem>
        <TickerItem>P95 LATENCY · 18MS</TickerItem>
        <TickerItem>TOKENS/S · 142.8</TickerItem>
        <TickerItem>THERMAL · 41C NOMINAL</TickerItem>
        <TickerItem>QUEUE DEPTH · 04</TickerItem>
      </Ticker>
    </div>
  ),
};
