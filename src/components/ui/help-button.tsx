"use client";

import { CircleHelp } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

export interface PageHelp {
  /** Dialog title, e.g. "Record waste". */
  title: string;
  /** One sentence: what this page is for. */
  summary: ReactNode;
  /** Short sections, each a heading plus a few sentences or a list. */
  sections: { heading: string; content: ReactNode }[];
}

/**
 * "How this page works" button for the page header. Opens a short, plain-language explanation of
 * the current screen, so nobody has to leave the app to find the user guide.
 *
 * Content is written next to each screen (`features/<name>/help.tsx`), not here: this component
 * only knows how to show it.
 */
export function HelpButton({ help }: { help: PageHelp }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        icon={<CircleHelp aria-hidden className="h-4 w-4" />}
        onClick={() => setOpen(true)}
        data-tour="page-help"
        className="text-fg-muted hover:text-fg"
      >
        How this page works
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={help.title}
        description={help.summary}
        footer={<Button onClick={() => setOpen(false)}>Got it</Button>}
      >
        <div className="grid gap-5 text-sm">
          {help.sections.map((section) => (
            <section key={section.heading} className="grid gap-1.5">
              <h3 className="text-fg font-semibold">{section.heading}</h3>
              <div className="text-fg-muted [&_strong]:text-fg grid gap-2 leading-relaxed [&_li]:ml-4 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1">
                {section.content}
              </div>
            </section>
          ))}
        </div>
      </Dialog>
    </>
  );
}
