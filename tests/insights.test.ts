import { matchingHomes } from "@/domain/matching";
import { recordViewingOutcome } from "@/services/appointments";
import { describe, expect, it } from "vitest";
import { addBusinessDays, isBusinessDay } from "@/domain/calendar";
import { attentionList, journey } from "@/domain/insights";
import { assessQualification } from "@/domain/qualification";
import { toDateInput } from "@/lib/format";
import { NOW, seed } from "./fixtures";

const db = seed();

describe("lead journey", () => {
  it("never grows from one stage to the next", () => {
    for (const days of [7, 30, 90]) {
      const j = journey(db, days, NOW);
      expect(j.answered).toBeLessThanOrEqual(j.inquiries);
      expect(j.qualified).toBeLessThanOrEqual(j.answered);
      expect(j.viewing).toBeLessThanOrEqual(j.qualified);
    }
  });
});

describe("attention list", () => {
  it("puts unanswered inquiries first", () => {
    const tasks = attentionList(db, NOW);
    expect(tasks[0]?.urgency).toBe("now");
    expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length);
  });
});

describe("sample data consistency", () => {
  it("only shows qualified stages for leads that pass the rules", () => {
    const past = db.leads.filter((l) =>
      ["qualified", "viewing", "negotiating", "won"].includes(l.status),
    );
    for (const lead of past) {
      const property = db.properties.find((p) => p.id === lead.propertyId)!;
      expect(assessQualification(lead.qualification, property).qualified, lead.name).toBe(true);
    }
  });

  it("books viewings on business days", () => {
    for (const a of db.appointments) expect(isBusinessDay(new Date(a.startsAt))).toBe(true);
  });
});

describe("business days", () => {
  it("skips weekends and Christmas Day", () => {
    const thursday = new Date(2026, 11, 24);
    expect(toDateInput(addBusinessDays(thursday, 1))).toBe("2026-12-28");
  });
});

describe("after the viewing", () => {
  it("moves a lead to negotiating when they want to make an offer, only once", () => {
    const db = seed();
    const viewing = db.appointments.find((a) => a.status === "confirmed")!;
    const ctx = { now: new Date(), id: (p: string) => `${p}-t`, user: "Tester" };
    const next = recordViewingOutcome(db, viewing.id, "offer", ctx);
    expect(next.leads.find((l) => l.id === viewing.leadId)?.status).toBe("negotiating");
    expect(next.appointments.find((a) => a.id === viewing.id)?.status).toBe("completed");
    expect(recordViewingOutcome(next, viewing.id, "not-a-fit", ctx)).toBe(next);
  });

  it("suggests only available homes within budget", () => {
    const db = seed();
    const lead = {
      ...db.leads[0]!,
      propertyId: "prop-juniper",
      qualification: { intent: "buy" as const, budget: 700_000 },
    };
    expect(matchingHomes(lead, db.properties).map((p) => p.id)).toEqual(["prop-rainey"]);
  });
});
