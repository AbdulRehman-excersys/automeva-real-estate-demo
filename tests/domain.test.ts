import { describe, expect, it } from "vitest";
import { DEFAULT_QUERY, queryLeads } from "@/domain/lead-query";
import { dashboardMetrics } from "@/domain/metrics";
import { assessQualification } from "@/domain/qualification";
import { slotsFor } from "@/domain/scheduling";
import { toDateInput } from "@/lib/format";
import { NOW, seed } from "./fixtures";

const db = seed();
const juniper = db.properties.find((p) => p.id === "prop-juniper")!;
const complete = {
  intent: "buy",
  budget: 700_000,
  location: "Mueller",
  timelineMonths: 3,
} as const;

describe("qualification", () => {
  it("qualifies a buyer who meets all four criteria", () => {
    expect(assessQualification(complete, juniper).qualified).toBe(true);
  });

  it.each([
    ["a budget under 90% of the price", { budget: 500_000 }],
    ["a timeline beyond six months", { timelineMonths: 12 }],
  ])("does not qualify %s", (_, change) => {
    const result = assessQualification({ ...complete, ...change }, juniper);
    expect(result).toMatchObject({ complete: true, qualified: false });
  });

  it("is incomplete while an answer is missing", () => {
    expect(assessQualification({ intent: "buy" }, juniper).complete).toBe(false);
  });
});

describe("viewing slots", () => {
  it("blocks past times and the agent's existing viewings", () => {
    const booked = db.appointments.find((a) => a.status === "confirmed")!;
    const date = toDateInput(new Date(booked.startsAt));
    const slot = slotsFor(date, booked.agentId, db.appointments, NOW).find(
      (s) => s.startsAt === booked.startsAt,
    );
    expect(slot?.available).toBe(false);
    const today = slotsFor(toDateInput(NOW), booked.agentId, db.appointments, NOW);
    expect(today[0]?.available).toBe(false);
  });

  it("returns nothing for an empty date", () => {
    expect(slotsFor("", "agent-marcus", [], NOW)).toEqual([]);
  });
});

describe("seed data", () => {
  it("has unique IDs and intact relationships", () => {
    for (const list of [db.leads, db.activities, db.messages, db.appointments, db.runs, db.notes]) {
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
    }
    const leads = new Set(db.leads.map((l) => l.id));
    for (const x of [...db.activities, ...db.messages, ...db.appointments, ...db.notes]) {
      expect(leads.has(x.leadId)).toBe(true);
    }
    for (const l of db.leads) {
      expect(db.properties.some((p) => p.id === l.propertyId)).toBe(true);
    }
  });

  it("never dates a lead or its activity in the future", () => {
    for (const x of [...db.activities, ...db.messages]) {
      expect(Date.parse(x.at)).toBeLessThanOrEqual(NOW.getTime());
    }
  });
});

describe("dashboard metrics", () => {
  it("agrees with itself across charts and totals", () => {
    const m = dashboardMetrics(db, 30, NOW);
    const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
    expect(sum(m.daily.map((d) => d.inquiries))).toBe(m.total);
    expect(sum(m.sources.map((s) => s.count))).toBe(m.total);
    expect(sum(m.pipeline.map((p) => p.count))).toBe(m.total);
  });

  it("widens with the date range", () => {
    expect(dashboardMetrics(db, 90, NOW).total).toBeGreaterThan(dashboardMetrics(db, 7, NOW).total);
  });
});

describe("lead search", () => {
  it("combines search, filters and sorting", () => {
    const byName = queryLeads(db, { ...DEFAULT_QUERY, search: "priya" }, NOW);
    expect(byName.map((l) => l.name)).toEqual(["Priya Raman"]);

    const qualified = queryLeads(
      db,
      { ...DEFAULT_QUERY, status: "qualified", sort: "name", direction: "asc" },
      NOW,
    );
    expect(qualified.every((l) => l.status === "qualified")).toBe(true);
    expect(qualified.map((l) => l.name)).toEqual(qualified.map((l) => l.name).sort());
  });

  it("keeps leads without a follow-up last in both directions", () => {
    for (const direction of ["asc", "desc"] as const) {
      const rows = queryLeads(db, { ...DEFAULT_QUERY, sort: "nextFollowUpAt", direction }, NOW);
      expect(rows.at(-1)?.nextFollowUpAt).toBeNull();
    }
  });
});
