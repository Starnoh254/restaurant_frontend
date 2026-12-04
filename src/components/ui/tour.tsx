"use client";

import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "./button";

export interface TourStep {
  id: string;
  /**
   * CSS selector(s) of the element to highlight. With several, the first one that is actually on
   * screen wins, which handles responsive layouts (e.g. the sidebar on desktop, the ☰ button on a
   * phone where the sidebar is hidden). No target, or none visible: the card is centred.
   */
  target?: string | readonly string[];
  title: ReactNode;
  body: ReactNode;
}

export type TourCloseReason = "finished" | "skipped";

export interface TourProps {
  steps: readonly TourStep[];
  open: boolean;
  onClose: (reason: TourCloseReason) => void;
}

/** Space between the highlighted element and the spotlight's edge, and the card's gap. */
const PAD = 6;
const GAP = 12;
const CARD_WIDTH = 340;
const EDGE = 12;

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function isOnScreen(el: Element): boolean {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth;
}

function findTarget(target: TourStep["target"]): HTMLElement | null {
  if (!target) return null;
  const selectors = typeof target === "string" ? [target] : target;
  for (const selector of selectors) {
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      if (isOnScreen(el)) return el;
    }
  }
  return null;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

/**
 * A guided tour: dims the page, cuts a "spotlight" around one element at a time, and explains it
 * in a small card next to it. Generic: the steps (and what they point at) come from the caller.
 *
 * Accessibility: the card is a modal dialog (`aria-modal`), focus moves to it on every step and
 * stays inside it (Tab cycles), Escape skips the tour and ←/→ move between steps. Elements are
 * targeted by `data-tour="..."` attributes so restyling a component doesn't break the tour.
 */
export function Tour({ steps, open, onClose }: TourProps) {
  // Portals need `document`, which doesn't exist during server rendering.
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  if (!open || !isClient || steps.length === 0) return null;
  // Mounted only while open, so every opening starts again from step 1 with fresh state.
  return <TourRunner steps={steps} onClose={onClose} />;
}

const noopSubscribe = () => () => {};

/** Which step a measurement belongs to, so a stale one is never drawn around the wrong element. */
interface Measurement {
  stepId: string;
  rect: Rect | null;
}

function TourRunner({ steps, onClose }: Omit<TourProps, "open">) {
  const [index, setIndex] = useState(0);
  const [measurement, setMeasurement] = useState<Measurement | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();

  const step = steps[Math.min(index, steps.length - 1)];
  const isLast = index >= steps.length - 1;
  const measured = measurement?.stepId === step.id;
  const rect = measured ? measurement.rect : null;

  // Find the step's element, scroll it into view, then keep its position in sync while the page
  // scrolls or resizes (the drawer, a card loading data above it...). Measuring happens in an
  // animation frame, i.e. after layout and any scrolling we started.
  useLayoutEffect(() => {
    const measure = () => {
      const el = findTarget(step.target);
      const r = el?.getBoundingClientRect();
      setMeasurement({
        stepId: step.id,
        rect: r ? { top: r.top, left: r.left, width: r.width, height: r.height } : null,
      });
    };

    const el = findTarget(step.target);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) {
        el.scrollIntoView({
          block: "center",
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
      }
    }

    let frame = requestAnimationFrame(measure);
    const onChange = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    window.addEventListener("resize", onChange);
    window.addEventListener("scroll", onChange, true);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onChange);
    observer?.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onChange);
      window.removeEventListener("scroll", onChange, true);
      observer?.disconnect();
    };
  }, [step]);

  // Move focus into the card on every step, so keyboard and screen-reader users follow along.
  useEffect(() => {
    primaryRef.current?.focus({ preventScroll: true });
  }, [index]);

  const next = () => (isLast ? onClose("finished") : setIndex((i) => i + 1));
  const back = () => setIndex((i) => Math.max(0, i - 1));

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose("skipped");
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      back();
    } else if (event.key === "Tab") {
      // Keep focus inside the card.
      const focusable = cardRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[70]" onKeyDown={onKeyDown}>
      {/* Blocks clicks on the page underneath; the tour is driven by its own buttons. */}
      <div aria-hidden className="absolute inset-0" />

      {rect ? (
        // The spotlight: a transparent box over the target whose giant shadow dims everything else.
        // Its border is an outline, not a Tailwind ring: rings are box-shadows and would clash.
        <div
          aria-hidden
          data-testid="tour-spotlight"
          className="outline-primary pointer-events-none absolute rounded-xl outline-2 motion-safe:transition-all motion-safe:duration-200"
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
            boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.55)",
          }}
        />
      ) : (
        <div aria-hidden className="absolute inset-0 bg-black/55" />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className="border-border bg-surface text-fg absolute grid gap-3 rounded-xl border p-4 shadow-2xl"
        // Invisible (but focusable) until measured, so it doesn't jump from the centre.
        style={{ ...cardPosition(rect), opacity: measured ? 1 : 0 }}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-base font-semibold">
            {step.title}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close tour"
            onClick={() => onClose("skipped")}
            className="-mt-1.5 -mr-2 h-8 w-8"
          >
            <X aria-hidden className="h-4 w-4" />
          </Button>
        </div>
        <div id={bodyId} className="text-fg-muted grid gap-2 text-sm">
          {step.body}
        </div>
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-fg-muted text-xs tabular-nums" aria-live="polite">
            {index + 1} of {steps.length}
          </span>
          <div className="flex gap-2">
            {index === 0 ? (
              <Button variant="ghost" size="sm" onClick={() => onClose("skipped")}>
                Skip tour
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={back}>
                Back
              </Button>
            )}
            <Button ref={primaryRef} size="sm" onClick={next}>
              {isLast ? "Done" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Beside tall sidebars, else below the target, else above, else centred; always on screen. */
function cardPosition(rect: Rect | null): CSSProperties {
  const width = Math.min(CARD_WIDTH, window.innerWidth - EDGE * 2);
  if (!rect) {
    return { width, top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
  }

  const left = Math.min(
    Math.max(EDGE, rect.left + rect.width / 2 - width / 2),
    window.innerWidth - width - EDGE,
  );
  const spaceBelow = window.innerHeight - (rect.top + rect.height + PAD);
  const spaceAbove = rect.top - PAD;
  const roughCardHeight = 220;
  const right = rect.left + rect.width + PAD + GAP;
  const roomOnRight = window.innerWidth - right >= width + EDGE;
  const beside = {
    width,
    left: right,
    top: Math.max(EDGE, Math.min(rect.top, window.innerHeight - 260)),
  };

  // A tall, narrow target (the sidebar) reads best with the card beside it.
  const tallAndNarrow =
    rect.height > window.innerHeight * 0.4 && rect.width < window.innerWidth / 3;
  if (tallAndNarrow && roomOnRight) return beside;
  if (spaceBelow >= roughCardHeight) {
    return { width, left, top: rect.top + rect.height + PAD + GAP };
  }
  if (spaceAbove >= roughCardHeight) {
    return { width, left, bottom: window.innerHeight - rect.top + PAD + GAP };
  }
  if (roomOnRight) return beside;
  return { width, top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
}
