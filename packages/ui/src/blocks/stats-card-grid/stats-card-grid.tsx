"use client";

import * as React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../components/card";
import { Badge } from "../../components/badge";
import { cn } from "../../lib/utils";

export interface StatItem {
  id: string;
  title: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  description?: string;
  icon?: React.ReactNode;
  /** Renders the metric on an inverted high-contrast Graphite faceplate. */
  highlighted?: boolean;
}

export interface StatsCardGridProps {
  stats: StatItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}

export function StatsCardGrid({
  stats,
  columns = 3,
  className,
}: StatsCardGridProps) {
  const gridColsClass =
    columns === 2
      ? "grid-cols-1 md:grid-cols-2"
      : columns === 4
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        : "grid-cols-1 md:grid-cols-3";

  if (stats.length === 0) {
    return (
      <div
        className={cn(
          "flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-border bg-secondary/40 px-8 py-12 text-center",
          className
        )}
      >
        <p className="text-sm font-medium text-foreground">
          No metrics available
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Stats will appear once evaluation activity is recorded.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("grid gap-5 w-full", gridColsClass, className)}>
      {stats.map((stat) => (
        <Card
          key={stat.id}
          variant={stat.highlighted ? "inverted" : "default"}
          className="relative overflow-hidden"
        >
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 px-6 pt-6 pb-3">
            <CardTitle
              className={cn(
                "text-xs font-medium",
                stat.highlighted ? "text-background/75" : "text-muted-foreground"
              )}
            >
              {stat.title}
            </CardTitle>
            {stat.icon && (
              <div
                className={cn(
                  "h-4 w-4 shrink-0",
                  stat.highlighted ? "text-background/75" : "text-muted-foreground"
                )}
              >
                {stat.icon}
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-2.5 px-6 pb-6 pt-0">
            <div
              className={cn(
                "text-2xl font-semibold tracking-tight font-mono tabular-nums",
                stat.highlighted ? "text-background" : "text-foreground"
              )}
            >
              {stat.value}
            </div>
            {(stat.change || stat.description) && (
              <div
                className={cn(
                  "flex flex-wrap items-center gap-2.5 text-xs",
                  stat.highlighted ? "text-background/75" : "text-muted-foreground"
                )}
              >
                {stat.change && (
                  <Badge
                    variant={
                      stat.trend === "up"
                        ? "default"
                        : stat.trend === "down"
                          ? "destructive"
                          : "secondary"
                    }
                    className="text-label px-1.5 py-0.5 font-mono"
                  >
                    {stat.change}
                  </Badge>
                )}
                {stat.description && <span>{stat.description}</span>}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
