"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";
import {
  WALKTHROUGHS,
  WALKTHROUGH_STORAGE_KEY,
  WalkthroughTone,
} from "@/lib/walkthrough-steps";
import { Button, Card, Pill } from "./ui";
import { Progress } from "./ui/progress";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { cn } from "@/lib/utils";

type StoredWalkthroughPrefs = {
  seen: Record<string, boolean>;
  disableAuto: boolean;
};

type RectBox = {
  top: number;
  left: number;
  width: number;
  height: number;
};

const EMPTY_PREFS: StoredWalkthroughPrefs = { seen: {}, disableAuto: false };

function readPrefs(): StoredWalkthroughPrefs {
  try {
    const raw = localStorage.getItem(WALKTHROUGH_STORAGE_KEY);
    if (!raw) return EMPTY_PREFS;
    const parsed = JSON.parse(raw) as Partial<StoredWalkthroughPrefs>;
    return {
      seen: parsed.seen && typeof parsed.seen === "object" ? parsed.seen : {},
      disableAuto: Boolean(parsed.disableAuto),
    };
  } catch {
    return EMPTY_PREFS;
  }
}

function writePrefs(prefs: StoredWalkthroughPrefs) {
  try {
    localStorage.setItem(WALKTHROUGH_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

const TONE_RING: Record<WalkthroughTone, string> = {
  blue: "ring-blue-500 border-blue-400",
  green: "ring-teal-500 border-teal-400",
  red: "ring-red-600 border-red-400",
};

export function PageWalkthrough({
  replaySignal,
  blocked,
}: {
  replaySignal: number;
  blocked: boolean;
}) {
  const pathname = usePathname();
  const tour = WALKTHROUGHS[pathname];

  const [activeRoute, setActiveRoute] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [disableAuto, setDisableAuto] = useState(false);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  const lastReplay = useRef(0);
  const open = Boolean(tour && activeRoute === pathname);
  const step = open ? tour.steps[stepIndex] : null;

  const markRouteSeen = useCallback((route: string, nextDisableAuto?: boolean) => {
    const current = readPrefs();
    writePrefs({
      seen: { ...current.seen, [route]: true },
      disableAuto:
        nextDisableAuto !== undefined ? nextDisableAuto : current.disableAuto,
    });
  }, []);

  const closeTour = useCallback(() => {
    if (tour) markRouteSeen(tour.route);
    setActiveRoute(null);
    setTargetRect(null);
  }, [markRouteSeen, tour]);

  const finishTour = useCallback(() => {
    if (tour) markRouteSeen(tour.route);
    setActiveRoute(null);
    setTargetRect(null);
  }, [markRouteSeen, tour]);

  // Auto-launch on first visit to each route (after ~350ms settle delay)
  useEffect(() => {
    if (!tour || blocked) return;

    const timer = setTimeout(() => {
      const prefs = readPrefs();
      setDisableAuto(prefs.disableAuto);
      if (prefs.disableAuto || prefs.seen[tour.route]) return;
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      setStepIndex(0);
      setActiveRoute(tour.route);
    }, 350);

    return () => clearTimeout(timer);
  }, [tour, blocked]);

  // Manual replay via navbar "? Page Tour" button
  useEffect(() => {
    if (replaySignal <= 0 || replaySignal === lastReplay.current) return;
    lastReplay.current = replaySignal;
    if (!tour) return;

    const timer = setTimeout(() => {
      const prefs = readPrefs();
      setDisableAuto(prefs.disableAuto);
      setStepIndex(0);
      setActiveRoute(tour.route);
    }, 0);

    return () => clearTimeout(timer);
  }, [replaySignal, tour]);

  // Close tour if a dialog/sheet opens underneath
  useEffect(() => {
    if (!open || !blocked) return;
    const timer = setTimeout(() => {
      setActiveRoute(null);
      setTargetRect(null);
    }, 0);
    return () => clearTimeout(timer);
  }, [open, blocked]);

  // Measure target element & keep spotlight aligned on scroll/resize
  useEffect(() => {
    if (!open || !step) return;

    let scrolled = false;
    const measure = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
      const el = document.querySelector(step.target);
      if (!el) {
        setTargetRect(null);
        return;
      }
      if (!scrolled) {
        scrolled = true;
        el.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "nearest",
        });
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        setTargetRect(null);
        return;
      }
      const pad = 6;
      setTargetRect({
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
      });
    };

    const initTimer = setTimeout(measure, 10);
    const settleTimer = setTimeout(measure, 280);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);

    return () => {
      clearTimeout(initTimer);
      clearTimeout(settleTimer);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, step]);

  const goNext = useCallback(() => {
    if (!tour) return;
    if (stepIndex + 1 >= tour.steps.length) {
      finishTour();
    } else {
      setStepIndex((i) => i + 1);
    }
  }, [finishTour, stepIndex, tour]);

  const goPrev = useCallback(() => {
    setStepIndex((i) => Math.max(0, i - 1));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeTour();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Enter") {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== "BUTTON" && tag !== "A" && tag !== "INPUT") {
          e.preventDefault();
          goNext();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeTour, goNext, goPrev]);

  if (!open || !tour || !step) return null;

  const isMobile = viewport.width < 640;
  const total = tour.steps.length;
  const progressValue = ((stepIndex + 1) / total) * 100;
  const isLast = stepIndex === total - 1;

  // Compute desktop popover position clamped inside viewport
  const cardWidth = 360;
  const estimatedHeight = 250;
  const margin = 16;

  let desktopStyle: React.CSSProperties | undefined;
  if (!isMobile) {
    if (targetRect) {
      const spaceBelow = viewport.height - (targetRect.top + targetRect.height);
      const spaceAbove = targetRect.top;
      let top: number;
      if (spaceBelow >= estimatedHeight + 14) {
        top = targetRect.top + targetRect.height + 12;
      } else if (spaceAbove >= estimatedHeight + 14) {
        top = targetRect.top - estimatedHeight - 12;
      } else {
        top = Math.max(margin, (viewport.height - estimatedHeight) / 2);
      }
      top = Math.max(
        margin,
        Math.min(top, viewport.height - estimatedHeight - margin),
      );
      const left = Math.max(
        margin,
        Math.min(
          targetRect.left,
          viewport.width - cardWidth - margin,
        ),
      );
      desktopStyle = { top, left, width: cardWidth };
    } else {
      desktopStyle = {
        top: Math.max(margin, (viewport.height - estimatedHeight) / 2),
        left: Math.max(margin, (viewport.width - cardWidth) / 2),
        width: cardWidth,
      };
    }
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={`${tour.label} walkthrough`}
    >
      {/* Click-catcher backdrop (dims entire screen if no target rect is mounted) */}
      <div
        className={cn(
          "fixed inset-0 transition-colors duration-200",
          targetRect ? "bg-transparent" : "bg-slate-950/55",
        )}
        onClick={closeTour}
      />

      {/* Spotlight ring around target element */}
      {targetRect && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none fixed z-[51] rounded-xl border-2 ring-4 transition-all duration-200",
            TONE_RING[step.tone],
          )}
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.56)",
          }}
        />
      )}

      {/* Walkthrough card */}
      <Card
        style={desktopStyle}
        className={cn(
          "fixed z-[52] gap-3 overflow-hidden border border-border bg-white p-0 shadow-2xl",
          isMobile && "inset-x-3 bottom-3 w-auto max-h-[82dvh] overflow-y-auto",
        )}
      >
        <div className="h-[3px] w-full bg-(image:--stripe)" />
        <div className="flex flex-col gap-3 px-4 pb-4 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Pill tone={step.tone}>{tour.label}</Pill>
              <span className="text-xs font-medium text-muted-foreground">
                Step {stepIndex + 1} of {total}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Close walkthrough"
              onClick={closeTour}
            >
              <X className="size-3.5" />
            </Button>
          </div>

          <Progress
            value={progressValue}
            aria-label="Walkthrough progress"
            className="h-1.5"
          />

          <div className="space-y-1">
            <h3 className="flex items-center gap-1.5 text-base font-semibold leading-snug text-foreground">
              <Sparkles className="size-4 shrink-0 text-primary" />
              {step.title}
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </div>

          <Label className="flex items-center gap-2 text-xs font-normal text-muted-foreground cursor-pointer select-none">
            <Checkbox
              checked={disableAuto}
              onCheckedChange={(checked) => {
                const next = Boolean(checked);
                setDisableAuto(next);
                if (tour) markRouteSeen(tour.route, next);
              }}
            />
            Don&apos;t show auto-tours
          </Label>

          <div className="flex items-center justify-between gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="px-2 text-xs text-muted-foreground"
              onClick={closeTour}
            >
              Skip Tour
            </Button>
            <div className="flex items-center gap-1.5">
              {stepIndex > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={goPrev}
                >
                  <ChevronLeft className="size-3.5" />
                  Back
                </Button>
              )}
              <Button type="button" size="sm" onClick={goNext}>
                {isLast ? "Finish" : "Next"}
                {!isLast && <ChevronRight className="size-3.5" />}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
