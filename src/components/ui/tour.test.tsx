import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tour, type TourStep } from "./tour";

const steps: TourStep[] = [
  { id: "a", title: "First", body: <p>Body one</p> },
  { id: "b", target: '[data-tour="thing"]', title: "Second", body: <p>Body two</p> },
  { id: "c", title: "Third", body: <p>Body three</p> },
];

describe("Tour", () => {
  it("renders nothing when closed", () => {
    render(<Tour steps={steps} open={false} onClose={vi.fn()} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("walks forwards and backwards, then reports finishing", async () => {
    const onClose = vi.fn();
    render(<Tour steps={steps} open onClose={onClose} />);

    const dialog = screen.getByRole("dialog", { name: "First" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("1 of 3")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("dialog", { name: "Second" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("dialog", { name: "First" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onClose).toHaveBeenCalledWith("finished");
  });

  it("supports the keyboard: arrows move, Escape skips", async () => {
    const onClose = vi.fn();
    render(<Tour steps={steps} open onClose={onClose} />);

    // Focus starts on the primary button, so keyboard users can just press Enter.
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("dialog", { name: "Second" })).toBeInTheDocument();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("dialog", { name: "First" })).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledWith("skipped");
  });

  it("can be skipped from the first step", async () => {
    const onClose = vi.fn();
    render(<Tour steps={steps} open onClose={onClose} />);
    await userEvent.click(screen.getByRole("button", { name: "Skip tour" }));
    expect(onClose).toHaveBeenCalledWith("skipped");
  });

  it("still shows a step whose target isn't on the page", async () => {
    render(<Tour steps={steps} open onClose={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    // No [data-tour="thing"] exists: the card is shown centred, with no spotlight.
    expect(screen.getByRole("dialog", { name: "Second" })).toBeInTheDocument();
    expect(screen.queryByTestId("tour-spotlight")).not.toBeInTheDocument();
  });

  it("starts from the first step again when reopened", async () => {
    const { rerender } = render(<Tour steps={steps} open onClose={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    rerender(<Tour steps={steps} open={false} onClose={vi.fn()} />);
    rerender(<Tour steps={steps} open onClose={vi.fn()} />);
    expect(screen.getByRole("dialog", { name: "First" })).toBeInTheDocument();
  });
});
