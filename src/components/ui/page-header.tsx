import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { HelpButton, type PageHelp } from "./help-button";

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Primary actions shown on the right (e.g. "New item"). */
  actions?: ReactNode;
  /** Renders a "← label" link above the title. */
  back?: { href: string; label: string };
  /** Adds a "How this page works" button that explains the screen. */
  help?: PageHelp;
}

/** The title block at the top of every screen, so all pages share one structure. */
export function PageHeader({ title, description, actions, back, help }: PageHeaderProps) {
  return (
    <div className="mb-6 grid gap-3">
      {(back || help) && (
        <div className="flex items-center justify-between gap-3">
          {back ? (
            <Link
              href={back.href}
              className="text-fg-muted hover:text-fg inline-flex w-fit items-center gap-1 text-sm transition-colors"
            >
              <ChevronLeft aria-hidden className="h-4 w-4" />
              {back.label}
            </Link>
          ) : (
            <span />
          )}
          {help && <HelpButton help={help} />}
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="text-fg text-2xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="text-fg-muted text-sm">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
