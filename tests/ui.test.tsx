import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GuideBar } from "@/components/layout/guide-bar";
import { CommandPalette } from "@/components/layout/command-palette";
import { BookingForm } from "@/features/appointments/booking-dialog";
import { NoteForm } from "@/features/leads/note-form";
import { QualificationSheet } from "@/features/conversation/qualification-sheet";
import { useDemoStore } from "@/store/demo-store";
import { seed } from "./fixtures";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/",
}));

beforeEach(() => useDemoStore.getState().reset());

describe("booking form", () => {
  it("explains what is missing and books nothing", async () => {
    const before = useDemoStore.getState().db.appointments.length;
    render(<BookingForm prefill={{}} onDone={vi.fn()} />);
    await act(() => userEvent.click(screen.getByRole("button", { name: "Confirm viewing" })));
    expect(await screen.findByText("Choose a lead.")).toBeVisible();
    expect(screen.getByText("Choose an available time.")).toBeVisible();
    expect(useDemoStore.getState().db.appointments).toHaveLength(before);
  });

  it("books the chosen slot and shows what happened", async () => {
    const onDone = vi.fn();
    const before = useDemoStore.getState().db.appointments.length;
    render(<BookingForm prefill={{ leadId: "lead-005" }} onDone={onDone} />);
    const slot = screen.getAllByRole("radio").find((r) => !r.hasAttribute("disabled"))!;
    expect(screen.getByRole("button", { name: "Confirm viewing" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Send and sign (simulated)" }));
    await userEvent.click(slot);
    await userEvent.click(screen.getByRole("button", { name: "Confirm viewing" }));
    expect(await screen.findByText("Viewing confirmed")).toBeVisible();
    expect(useDemoStore.getState().db.appointments).toHaveLength(before + 1);
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onDone).toHaveBeenCalled();
  });
});

describe("note form", () => {
  it("validates before saving", async () => {
    const onSave = vi.fn();
    render(<NoteForm onSave={onSave} />);
    await userEvent.click(screen.getByRole("button", { name: "Save note" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Write a note");
    await userEvent.type(screen.getByLabelText("New note"), "Call after 5 pm");
    await userEvent.click(screen.getByRole("button", { name: "Save note" }));
    await vi.waitFor(() => expect(onSave).toHaveBeenCalledWith("Call after 5 pm"));
  });
});

describe("qualification sheet", () => {
  it("states the verdict in words", () => {
    const db = seed();
    const lead = db.leads.find((l) => l.name === "Elena Petrova")!;
    const property = db.properties.find((p) => p.id === lead.propertyId)!;
    render(<QualificationSheet lead={lead} property={property} messages={[]} />);
    expect(screen.getByText("Qualified")).toBeInTheDocument();
  });
});

describe("guide bar", () => {
  it("starts the storyline and moves to the next step", async () => {
    render(<GuideBar onReset={vi.fn()} />);
    expect(screen.getByText("A buyer sends an inquiry")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: /Simulate new inquiry/ }));
    expect(useDemoStore.getState().db.simulation?.leadId).toBe("lead-demo");
    expect(screen.getByText(/Step 4 of 10/)).toBeVisible();
  });
});

describe("command palette", () => {
  it("opens from the keyboard and jumps to a lead", async () => {
    render(<CommandPalette />);
    await userEvent.keyboard("{Control>}k{/Control}");
    await userEvent.type(screen.getByRole("combobox"), "priya{Enter}");
    expect(push).toHaveBeenLastCalledWith("/leads/lead-001");
  });
});
