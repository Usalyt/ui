"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { cn } from "../../lib/utils";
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
import { Label } from "../../components/label";
import { LedIndicator } from "../../components/led-indicator";
import { NativeSelect, NativeSelectOption } from "../../components/native-select";
import { Progress } from "../../components/progress";
import { Separator } from "../../components/separator";
import {
  Step,
  StepDescription,
  StepIndicator,
  Stepper,
  StepSeparator,
  StepTitle,
} from "../../components/stepper";
import { Switch } from "../../components/switch";

export interface OnboardingData {
  workspaceName: string;
  workspaceSlug: string;
  teamSize: string;
  preset: "graphite" | "nothing" | "linear";
  enableTelemetry: boolean;
  enableMcp: boolean;
}

export interface OnboardingWizardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional initial values for pre-populating the wizard. */
  initialData?: Partial<OnboardingData>;
  /** Callback fired when the final step is completed. */
  onComplete?: (data: OnboardingData) => void;
}

const STEPS = [
  {
    id: 0,
    title: "Workspace",
    cardTitle: "Workspace Details",
    description: "Identity & team scale",
  },
  {
    id: 1,
    title: "System Preset",
    cardTitle: "Design & Telemetry Setup",
    description: "Theme & tooling",
  },
  {
    id: 2,
    title: "Review",
    cardTitle: "Review & Provision",
    description: "Verify & provision",
  },
] as const;

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function sanitizeSlugDraft(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+/, "");
}

const DEFAULT_DATA: OnboardingData = {
  workspaceName: "",
  workspaceSlug: "",
  teamSize: "1-10",
  preset: "graphite",
  enableTelemetry: true,
  enableMcp: true,
};

export const OnboardingWizard = React.forwardRef<HTMLDivElement, OnboardingWizardProps>(
  ({ initialData, onComplete, className, ...props }, ref) => {
    const [step, setStep] = React.useState(0);
    const [slugTouched, setSlugTouched] = React.useState(Boolean(initialData?.workspaceSlug));
    const [error, setError] = React.useState<string | null>(null);
    const [completed, setCompleted] = React.useState(false);
    const [data, setData] = React.useState<OnboardingData>({
      ...DEFAULT_DATA,
      ...initialData,
    });

    const progressPercent = completed ? 100 : Math.round(((step + 1) / STEPS.length) * 100);

    const handleNameChange = (nextName: string) => {
      setError(null);
      setData((prev) => ({
        ...prev,
        workspaceName: nextName,
        workspaceSlug: slugTouched ? prev.workspaceSlug : slugify(nextName),
      }));
    };

    const validateCurrentStep = (): boolean => {
      if (step === 0) {
        if (!data.workspaceName.trim()) {
          setError("Workspace name is required to continue.");
          return false;
        }
        const normalizedSlug = slugify(data.workspaceSlug);
        if (!normalizedSlug) {
          setError("Workspace slug is required to continue.");
          return false;
        }
        if (normalizedSlug !== data.workspaceSlug) {
          setData((prev) => ({ ...prev, workspaceSlug: normalizedSlug }));
        }
      }
      setError(null);
      return true;
    };

    const handleNext = () => {
      if (!validateCurrentStep()) return;
      if (step < STEPS.length - 1) {
        setStep((prev) => prev + 1);
      } else {
        const finalData: OnboardingData = {
          ...data,
          workspaceName: data.workspaceName.trim(),
          workspaceSlug: slugify(data.workspaceSlug),
        };
        setData(finalData);
        setCompleted(true);
        onComplete?.(finalData);
      }
    };

    const handleBack = () => {
      setError(null);
      setStep((prev) => Math.max(0, prev - 1));
    };

    const handleReset = () => {
      setCompleted(false);
      setStep(0);
      setError(null);
    };

    return (
      <div
        ref={ref}
        data-slot="onboarding-wizard"
        className={cn("@container w-full", className)}
        {...props}
      >
        <div className="mx-auto w-full max-w-2xl space-y-6">
          {/* Progress header */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Step {Math.min(step + 1, STEPS.length)} of {STEPS.length}
                </span>
                <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">
                  Provision Usalyt Workspace
                </h2>
              </div>
              <LedIndicator
                tone={completed ? "success" : "primary"}
                state={completed ? "steady" : "pulse"}
                label={completed ? "READY" : "SETUP"}
              />
            </div>

            <Progress value={progressPercent} size="sm" aria-label="Onboarding progress" />

            <Stepper className="pt-1">
              {STEPS.map((item, idx) => {
                const status = completed
                  ? "completed"
                  : idx < step
                    ? "completed"
                    : idx === step
                      ? error
                        ? "error"
                        : "active"
                      : "inactive";

                return (
                  <React.Fragment key={item.id}>
                    <Step status={status} stepNumber={idx + 1}>
                      <StepIndicator status={status} stepNumber={idx + 1} />
                      <div className="hidden @md:block">
                        <StepTitle className="m-0">{item.title}</StepTitle>
                        <StepDescription className="m-0">{item.description}</StepDescription>
                      </div>
                    </Step>
                    {idx < STEPS.length - 1 ? <StepSeparator /> : null}
                  </React.Fragment>
                );
              })}
            </Stepper>
          </div>

          <Card variant="instrument">
            {completed ? (
              <>
                <CardHeader>
                  <div className="flex items-center gap-2 text-pulse-green-foreground">
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                    <CardTitle>Workspace provisioned</CardTitle>
                  </div>
                  <CardDescription>
                    Your design system environment is configured and ready for CLI and MCP
                    integration.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="default">{data.workspaceName}</Badge>
                    <Badge variant="neutral" className="font-mono">
                      /{data.workspaceSlug}
                    </Badge>
                    <Badge variant="outline" className="uppercase">
                      {data.preset}
                    </Badge>
                    <Badge variant="pulse-green">{data.teamSize} seats</Badge>
                  </div>
                </CardContent>
                <CardFooter className="justify-between border-t border-border pt-4">
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Reconfigure
                  </Button>
                  <Badge variant="neutral" className="font-mono text-[10px]">
                    npx usalyt init --preset {data.preset}
                  </Badge>
                </CardFooter>
              </>
            ) : (
              <>
                <CardHeader>
                  <CardTitle>{STEPS[step].cardTitle}</CardTitle>
                  <CardDescription>{STEPS[step].description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-5">
                  {error ? (
                    <div
                      role="alert"
                      className="rounded-md border border-coral-red/40 bg-coral-red/10 px-3.5 py-2.5 text-xs font-medium text-coral-red-foreground"
                    >
                      {error}
                    </div>
                  ) : null}

                  {step === 0 ? (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="onboarding-workspace-name" required>
                          Workspace name
                        </Label>
                        <Input
                          id="onboarding-workspace-name"
                          placeholder="e.g. Braun Industrial Lab"
                          value={data.workspaceName}
                          aria-invalid={error !== null && !data.workspaceName.trim()}
                          onChange={(event) => handleNameChange(event.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="onboarding-workspace-slug" required>
                            Workspace slug
                          </Label>
                          <Input
                            id="onboarding-workspace-slug"
                            placeholder="braun-industrial-lab"
                            value={data.workspaceSlug}
                            aria-invalid={error !== null && !slugify(data.workspaceSlug)}
                            onChange={(event) => {
                              setSlugTouched(true);
                              setError(null);
                              setData((prev) => ({
                                ...prev,
                                workspaceSlug: sanitizeSlugDraft(event.target.value),
                              }));
                            }}
                            onBlur={() => {
                              setData((prev) => ({
                                ...prev,
                                workspaceSlug: slugify(prev.workspaceSlug),
                              }));
                            }}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="onboarding-team-size">Team size</Label>
                          <NativeSelect
                            id="onboarding-team-size"
                            value={data.teamSize}
                            onChange={(event) =>
                              setData((prev) => ({ ...prev, teamSize: event.target.value }))
                            }
                          >
                            <NativeSelectOption value="1-10">1–10 engineers</NativeSelectOption>
                            <NativeSelectOption value="11-50">11–50 engineers</NativeSelectOption>
                            <NativeSelectOption value="51-200">51–200 engineers</NativeSelectOption>
                            <NativeSelectOption value="200+">200+ engineers</NativeSelectOption>
                          </NativeSelect>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {step === 1 ? (
                    <div className="space-y-5">
                      <div className="space-y-2">
                        <Label htmlFor="onboarding-preset">Design preset</Label>
                        <NativeSelect
                          id="onboarding-preset"
                          value={data.preset}
                          onChange={(event) =>
                            setData((prev) => ({
                              ...prev,
                              preset: event.target.value as OnboardingData["preset"],
                            }))
                          }
                        >
                          <NativeSelectOption value="graphite">
                            Graphite — Braun Anodized Chalk &amp; Signal Orange
                          </NativeSelectOption>
                          <NativeSelectOption value="nothing">
                            Nothing — Pure OLED &amp; Dot-Matrix Red
                          </NativeSelectOption>
                          <NativeSelectOption value="linear">
                            Linear — Near-Black &amp; Lavender Blue
                          </NativeSelectOption>
                        </NativeSelect>
                      </div>

                      <Separator />

                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-field px-4 py-3">
                          <div>
                            <p className="m-0 text-sm font-medium text-foreground">
                              Hardware telemetry widgets
                            </p>
                            <p className="m-0 text-xs text-muted-foreground">
                              Include dot-matrix displays, segmented meters, and rotary dials.
                            </p>
                          </div>
                          <Switch
                            aria-label="Hardware telemetry widgets"
                            checked={data.enableTelemetry}
                            onCheckedChange={(checked) =>
                              setData((prev) => ({ ...prev, enableTelemetry: checked }))
                            }
                          />
                        </div>

                        <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-field px-4 py-3">
                          <div>
                            <p className="m-0 text-sm font-medium text-foreground">
                              AI-native MCP server config
                            </p>
                            <p className="m-0 text-xs text-muted-foreground">
                              Scaffold local MCP client configuration during CLI initialization.
                            </p>
                          </div>
                          <Switch
                            aria-label="AI-native MCP server config"
                            checked={data.enableMcp}
                            onCheckedChange={(checked) =>
                              setData((prev) => ({ ...prev, enableMcp: checked }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {step === 2 ? (
                    <dl className="m-0 divide-y divide-border rounded-lg border border-border bg-field">
                      <div className="flex items-center justify-between px-4 py-3 text-sm">
                        <dt className="text-muted-foreground">Workspace</dt>
                        <dd className="m-0 font-medium text-foreground">{data.workspaceName}</dd>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3 text-sm">
                        <dt className="text-muted-foreground">Slug</dt>
                        <dd className="m-0 font-mono text-xs text-foreground">
                          /{data.workspaceSlug}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3 text-sm">
                        <dt className="text-muted-foreground">Team scale</dt>
                        <dd className="m-0 font-mono text-xs text-foreground">{data.teamSize}</dd>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3 text-sm">
                        <dt className="text-muted-foreground">Visual preset</dt>
                        <dd className="m-0">
                          <Badge variant="neutral" className="uppercase">
                            {data.preset}
                          </Badge>
                        </dd>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3 text-sm">
                        <dt className="text-muted-foreground">Modules</dt>
                        <dd className="m-0 font-mono text-xs text-foreground">
                          {[
                            data.enableTelemetry ? "Telemetry" : null,
                            data.enableMcp ? "MCP" : null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Core only"}
                        </dd>
                      </div>
                    </dl>
                  ) : null}
                </CardContent>

                <CardFooter className="justify-between border-t border-border pt-4">
                  <Button variant="outline" onClick={handleBack} disabled={step === 0}>
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back
                  </Button>
                  <Button onClick={handleNext}>
                    {step === STEPS.length - 1 ? "Complete setup" : "Continue"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </CardFooter>
              </>
            )}
          </Card>
        </div>
      </div>
    );
  },
);
OnboardingWizard.displayName = "OnboardingWizard";
