import { describe, expect, it } from "vitest";
import { storylineSteps } from "@/domain/storyline";
import type { Database } from "@/domain/types";
import { slotsFor } from "@/domain/scheduling";
import { bookViewing } from "@/services/appointments";
import { testRun } from "@/services/automations";
import { reply, startInquiry } from "@/services/conversation";
import { addNote, changeStatus, sendFollowUp } from "@/services/leads";
import { context, NOW, seed } from "./fixtures";

const demoLead = (db: Database) => db.leads.find((l) => l.id === "lead-demo")!;
const converse = (db: Database, choices: number[]) =>
  choices.reduce((current, choice) => reply(current, choice, context()), db);
const book = (db: Database) => {
  const slot = slotsFor("2026-03-12", "agent-sofia", db.appointments, NOW).find(
    (s) => s.available,
  )!;
  return bookViewing(
    db,
    {
      leadId: "lead-demo",
      propertyId: "prop-juniper",
      agentId: "agent-sofia",
      startsAt: slot.startsAt,
      notes: "",
    },
    context(),
  );
};
const without = (db: Database, id: string): Database => ({
  ...db,
  automations: db.automations.map((a) => (a.id === id ? { ...a, enabled: false } : a)),
});

describe("storyline", () => {
  it("takes a new inquiry all the way to a booked viewing", () => {
    let db = startInquiry(seed(), context());
    expect(demoLead(db).status).toBe("contacted");

    db = converse(db, [0, 0, 0, 0]);
    expect(demoLead(db)).toMatchObject({ status: "qualified", ownerId: "agent-marcus" });
    expect(db.simulation?.step).toBe("invite");

    db = book(converse(db, [0]));
    expect(demoLead(db)).toMatchObject({ status: "viewing", ownerId: "agent-sofia" });
    expect(db.messages.at(-1)?.body).toContain("is confirmed");
    expect(storylineSteps(db).every((s) => s.done)).toBe(true);
  });

  it("moves an unqualified buyer to nurturing without an invitation", () => {
    const db = converse(startInquiry(seed(), context()), [0, 1, 0, 0]);
    expect(demoLead(db).status).toBe("nurturing");
    expect(db.simulation?.step).toBe("done");
  });

  it("creates the demo lead only once", () => {
    const db = startInquiry(seed(), context());
    expect(startInquiry(db, context())).toBe(db);
  });

  it("waits for an agent when automatic replies are off", () => {
    const db = startInquiry(without(seed(), "inquiry-response"), context());
    expect(demoLead(db).status).toBe("new");
    expect(reply(db, 0, context())).toBe(db);
  });
});

describe("booking", () => {
  it("rejects a slot that has just been taken", () => {
    const db = book(startInquiry(seed(), context()));
    const taken = db.appointments.at(-1)!;
    expect(() => bookViewing(db, { ...taken, leadId: "lead-001" }, context())).toThrow(
      /no longer available/,
    );
  });

  it("skips the confirmation when that workflow is off", () => {
    const db = book(without(startInquiry(seed(), context()), "booking-confirmation"));
    expect(db.messages.filter((m) => m.body.includes("is confirmed"))).toHaveLength(0);
    expect(db.runs.at(-1)?.outcome).toBe("skipped");
  });
});

describe("lead actions", () => {
  it("records status changes and clears follow-ups on closed leads", () => {
    const db = changeStatus(seed(), "lead-001", "lost", context());
    expect(db.leads.find((l) => l.id === "lead-001")?.nextFollowUpAt).toBeNull();
    expect(db.activities.at(-1)?.summary).toBe("Status changed from New to Lost");
  });

  it("ignores blank notes", () => {
    const db = seed();
    expect(addNote(db, "lead-001", "   ", context())).toBe(db);
  });

  it("marks a new lead contacted after a follow-up", () => {
    const db = sendFollowUp(seed(), "lead-001", context());
    expect(db.leads.find((l) => l.id === "lead-001")?.status).toBe("contacted");
  });

  it("runs a workflow test without changing lead status", () => {
    const before = seed();
    const after = testRun(before, "crm-update", context());
    expect(after.runs).toHaveLength(before.runs.length + 1);
    expect(after.leads).toBe(before.leads);
  });
});
