"use client";

import * as React from "react";
import { AlertTriangle, Bell, Check, Palette, User } from "lucide-react";
import { cn } from "../../lib/utils";
import { Avatar, AvatarFallback } from "../../components/avatar";
import { Badge } from "../../components/badge";
import { Button } from "../../components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/card";
import { Input } from "../../components/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "../../components/item";
import { Label } from "../../components/label";
import { LedIndicator } from "../../components/led-indicator";
import { NativeSelect, NativeSelectOption } from "../../components/native-select";
import { Separator } from "../../components/separator";
import { Switch } from "../../components/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/tabs";

export type SettingsSectionId = "profile" | "appearance" | "notifications" | "danger";

export interface SettingsValues {
  displayName: string;
  email: string;
  role: string;
  preset: "graphite" | "nothing" | "linear";
  dotMatrixHeaders: boolean;
  compactDensity: boolean;
  notifications: {
    deployments: boolean;
    incidents: boolean;
    digest: boolean;
    security: boolean;
  };
}

export interface SettingsShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Initial section selected on mount. */
  defaultSection?: SettingsSectionId;
  /** Optional initial values for controlled/seeded previews. */
  initialValues?: Partial<SettingsValues>;
  /** Callback fired when any save action completes. */
  onSave?: (values: SettingsValues) => void;
  /** Callback fired after confirming workspace deletion in the Danger Zone. */
  onDeleteWorkspace?: () => void;
}

const DEFAULT_VALUES: SettingsValues = {
  displayName: "Elena Vance",
  email: "elena@usalyt.dev",
  role: "design-engineer",
  preset: "graphite",
  dotMatrixHeaders: true,
  compactDensity: false,
  notifications: {
    deployments: true,
    incidents: true,
    digest: false,
    security: true,
  },
};

export const SettingsShell = React.forwardRef<HTMLDivElement, SettingsShellProps>(
  (
    { defaultSection = "profile", initialValues, onSave, onDeleteWorkspace, className, ...props },
    ref,
  ) => {
    const [values, setValues] = React.useState<SettingsValues>({
      ...DEFAULT_VALUES,
      ...initialValues,
      notifications: {
        ...DEFAULT_VALUES.notifications,
        ...initialValues?.notifications,
      },
    });
    const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
    const [confirmingDelete, setConfirmingDelete] = React.useState(false);
    const [deleted, setDeleted] = React.useState(false);

    const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSave?.(values);
      setSaveMessage("Settings saved successfully.");
    };

    const handleSavePreferences = () => {
      onSave?.(values);
      setSaveMessage("Settings saved successfully.");
    };

    const initials = values.displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

    return (
      <div
        ref={ref}
        data-slot="settings-shell"
        className={cn("@container w-full", className)}
        {...props}
      >
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">
                  Workspace Settings
                </h2>
                <Badge variant="neutral" className="font-mono text-[10px] uppercase">
                  v2.0
                </Badge>
              </div>
              <p className="m-0 text-sm text-muted-foreground">
                Manage profile identity, visual presets, telemetry alerts, and workspace lifecycle.
              </p>
            </div>
            {saveMessage ? (
              <div
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2 rounded-md border border-pulse-green/40 bg-pulse-green/10 px-3 py-1.5 text-xs font-medium text-pulse-green-foreground"
              >
                <Check className="size-3.5" aria-hidden="true" />
                {saveMessage}
              </div>
            ) : (
              <LedIndicator tone="success" state="steady" label="SYNCED" />
            )}
          </div>

          <Tabs defaultValue={defaultSection} className="w-full">
            <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-[220px_minmax(0,1fr)]">
              {/* Navigation rail / horizontal tab strip */}
              <TabsList
                showIndicator={false}
                className="flex h-fit flex-row flex-wrap gap-1 border-b border-border pb-2 @3xl:flex-col @3xl:items-stretch @3xl:border-b-0 @3xl:border-r @3xl:pr-4 @3xl:pb-0"
              >
                <TabsTrigger
                  value="profile"
                  className="justify-start gap-2 rounded-md border-b-0 px-3 py-2 text-sm data-active:bg-secondary data-active:text-foreground"
                >
                  <User className="size-4 shrink-0" aria-hidden="true" />
                  Profile
                </TabsTrigger>
                <TabsTrigger
                  value="appearance"
                  className="justify-start gap-2 rounded-md border-b-0 px-3 py-2 text-sm data-active:bg-secondary data-active:text-foreground"
                >
                  <Palette className="size-4 shrink-0" aria-hidden="true" />
                  Appearance
                </TabsTrigger>
                <TabsTrigger
                  value="notifications"
                  className="justify-start gap-2 rounded-md border-b-0 px-3 py-2 text-sm data-active:bg-secondary data-active:text-foreground"
                >
                  <Bell className="size-4 shrink-0" aria-hidden="true" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger
                  value="danger"
                  className="justify-start gap-2 rounded-md border-b-0 px-3 py-2 text-sm text-coral-red-foreground data-active:bg-coral-red/10 data-active:text-coral-red-foreground"
                >
                  <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                  Danger Zone
                </TabsTrigger>
              </TabsList>

              {/* Section Panels */}
              <div className="min-w-0">
                <TabsContent value="profile" className="mt-0">
                  <Card variant="instrument">
                    <form onSubmit={handleSave}>
                      <CardHeader>
                        <CardTitle>Profile</CardTitle>
                        <CardDescription>
                          Update your operator identity displayed across commits, traces, and audit
                          logs.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-5">
                        <div className="flex items-center gap-4">
                          <Avatar size="lg">
                            <AvatarFallback>{initials || "US"}</AvatarFallback>
                          </Avatar>
                          <div className="space-y-1">
                            <p className="m-0 text-sm font-medium text-foreground">
                              {values.displayName}
                            </p>
                            <p className="m-0 font-mono text-xs text-muted-foreground">
                              {values.email}
                            </p>
                          </div>
                        </div>

                        <Separator />

                        <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="settings-display-name">Display name</Label>
                            <Input
                              id="settings-display-name"
                              value={values.displayName}
                              onChange={(event) => {
                                setSaveMessage(null);
                                setValues((prev) => ({
                                  ...prev,
                                  displayName: event.target.value,
                                }));
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="settings-email">Email address</Label>
                            <Input
                              id="settings-email"
                              type="email"
                              value={values.email}
                              onChange={(event) => {
                                setSaveMessage(null);
                                setValues((prev) => ({ ...prev, email: event.target.value }));
                              }}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="settings-role">Primary role</Label>
                          <NativeSelect
                            id="settings-role"
                            value={values.role}
                            onChange={(event) => {
                              setSaveMessage(null);
                              setValues((prev) => ({ ...prev, role: event.target.value }));
                            }}
                          >
                            <NativeSelectOption value="design-engineer">
                              Design Systems Engineer
                            </NativeSelectOption>
                            <NativeSelectOption value="frontend-architect">
                              Frontend Architect
                            </NativeSelectOption>
                            <NativeSelectOption value="product-designer">
                              Product Designer
                            </NativeSelectOption>
                          </NativeSelect>
                        </div>
                      </CardContent>
                      <CardFooter className="justify-end border-t border-border pt-4">
                        <Button type="submit">Save changes</Button>
                      </CardFooter>
                    </form>
                  </Card>
                </TabsContent>

                <TabsContent value="appearance" className="mt-0">
                  <Card variant="instrument">
                    <CardHeader>
                      <CardTitle>Appearance</CardTitle>
                      <CardDescription>
                        Configure design tokens, dot-matrix display headings, and surface density.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="space-y-2">
                        <Label htmlFor="settings-preset">Visual preset</Label>
                        <NativeSelect
                          id="settings-preset"
                          value={values.preset}
                          onChange={(event) => {
                            setSaveMessage(null);
                            setValues((prev) => ({
                              ...prev,
                              preset: event.target.value as SettingsValues["preset"],
                            }));
                          }}
                        >
                          <NativeSelectOption value="graphite">
                            Graphite (Braun Anodized Chalk)
                          </NativeSelectOption>
                          <NativeSelectOption value="nothing">
                            Nothing (OLED &amp; Signal Red)
                          </NativeSelectOption>
                          <NativeSelectOption value="linear">
                            Linear (Near-Black &amp; Lavender)
                          </NativeSelectOption>
                        </NativeSelect>
                      </div>

                      <ItemGroup className="rounded-lg border border-border">
                        <Item size="sm">
                          <ItemContent>
                            <ItemTitle>Dot-matrix display headings</ItemTitle>
                            <ItemDescription>
                              Enable hardware dot-matrix lettering on widget frame titles.
                            </ItemDescription>
                          </ItemContent>
                          <ItemActions>
                            <Switch
                              aria-label="Dot-matrix display headings"
                              checked={values.dotMatrixHeaders}
                              onCheckedChange={(checked) => {
                                setSaveMessage(null);
                                setValues((prev) => ({ ...prev, dotMatrixHeaders: checked }));
                              }}
                            />
                          </ItemActions>
                        </Item>
                        <ItemSeparator />
                        <Item size="sm">
                          <ItemContent>
                            <ItemTitle>Compact instrument density</ItemTitle>
                            <ItemDescription>
                              Tighten spacing rhythm for telemetry grids and dense control decks.
                            </ItemDescription>
                          </ItemContent>
                          <ItemActions>
                            <Switch
                              aria-label="Compact instrument density"
                              checked={values.compactDensity}
                              onCheckedChange={(checked) => {
                                setSaveMessage(null);
                                setValues((prev) => ({ ...prev, compactDensity: checked }));
                              }}
                            />
                          </ItemActions>
                        </Item>
                      </ItemGroup>
                    </CardContent>
                    <CardFooter className="justify-end border-t border-border pt-4">
                      <Button type="button" onClick={handleSavePreferences}>
                        Save preferences
                      </Button>
                    </CardFooter>
                  </Card>
                </TabsContent>

                <TabsContent value="notifications" className="mt-0">
                  <Card variant="instrument">
                    <CardHeader>
                      <CardTitle>Notifications</CardTitle>
                      <CardDescription>
                        Choose which operational signals trigger workspace alerts.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ItemGroup className="rounded-lg border border-border">
                        <Item size="sm">
                          <ItemContent>
                            <ItemTitle>Deployment alerts</ItemTitle>
                            <ItemDescription>
                              Receive notifications when registry builds or packages publish.
                            </ItemDescription>
                          </ItemContent>
                          <ItemActions>
                            <Switch
                              aria-label="Deployment alerts"
                              checked={values.notifications.deployments}
                              onCheckedChange={(checked) => {
                                setSaveMessage(null);
                                setValues((prev) => ({
                                  ...prev,
                                  notifications: { ...prev.notifications, deployments: checked },
                                }));
                              }}
                            />
                          </ItemActions>
                        </Item>
                        <ItemSeparator />
                        <Item size="sm">
                          <ItemContent>
                            <ItemTitle>Incident escalations</ItemTitle>
                            <ItemDescription>
                              Immediate telemetry warnings when p95 latency or errors spike.
                            </ItemDescription>
                          </ItemContent>
                          <ItemActions>
                            <Switch
                              aria-label="Incident escalations"
                              checked={values.notifications.incidents}
                              onCheckedChange={(checked) => {
                                setSaveMessage(null);
                                setValues((prev) => ({
                                  ...prev,
                                  notifications: { ...prev.notifications, incidents: checked },
                                }));
                              }}
                            />
                          </ItemActions>
                        </Item>
                        <ItemSeparator />
                        <Item size="sm">
                          <ItemContent>
                            <ItemTitle>Weekly audit digest</ItemTitle>
                            <ItemDescription>
                              Summary of WCAG contrast checks, bundle size, and registry drift.
                            </ItemDescription>
                          </ItemContent>
                          <ItemActions>
                            <Switch
                              aria-label="Weekly audit digest"
                              checked={values.notifications.digest}
                              onCheckedChange={(checked) => {
                                setSaveMessage(null);
                                setValues((prev) => ({
                                  ...prev,
                                  notifications: { ...prev.notifications, digest: checked },
                                }));
                              }}
                            />
                          </ItemActions>
                        </Item>
                        <ItemSeparator />
                        <Item size="sm">
                          <ItemContent>
                            <ItemTitle>Security advisories</ItemTitle>
                            <ItemDescription>
                              Critical dependency alerts and authentication policy updates.
                            </ItemDescription>
                          </ItemContent>
                          <ItemActions>
                            <Switch
                              aria-label="Security advisories"
                              checked={values.notifications.security}
                              onCheckedChange={(checked) => {
                                setSaveMessage(null);
                                setValues((prev) => ({
                                  ...prev,
                                  notifications: { ...prev.notifications, security: checked },
                                }));
                              }}
                            />
                          </ItemActions>
                        </Item>
                      </ItemGroup>
                    </CardContent>
                    <CardFooter className="justify-end border-t border-border pt-4">
                      <Button type="button" onClick={handleSavePreferences}>
                        Save alert rules
                      </Button>
                    </CardFooter>
                  </Card>
                </TabsContent>

                <TabsContent value="danger" className="mt-0">
                  <Card className="border-coral-red/40">
                    <CardHeader>
                      <CardTitle className="text-coral-red-foreground">Danger Zone</CardTitle>
                      <CardDescription>
                        Irreversible workspace operations. Proceed with explicit confirmation.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-coral-red/40 bg-coral-red/10 p-4">
                        <div className="space-y-1">
                          <p className="m-0 text-sm font-medium text-foreground">
                            Delete this workspace
                          </p>
                          <p className="m-0 text-xs text-muted-foreground">
                            Permanently removes custom theme presets, telemetry logs, and API keys.
                          </p>
                        </div>

                        {deleted ? (
                          <Badge variant="destructive">Deletion scheduled</Badge>
                        ) : confirmingDelete ? (
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setConfirmingDelete(false)}
                            >
                              Cancel
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                setConfirmingDelete(false);
                                setDeleted(true);
                                onDeleteWorkspace?.();
                              }}
                            >
                              Confirm permanent deletion
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setConfirmingDelete(true)}
                          >
                            Delete workspace
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </div>
            </div>
          </Tabs>
        </div>
      </div>
    );
  },
);
SettingsShell.displayName = "SettingsShell";
