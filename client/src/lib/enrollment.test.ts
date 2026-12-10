import { describe, expect, it } from "vitest";
import { simulateEnrollment } from "./enrollment";
import { simulateEnrollment as simulateEnrollmentEn } from "./en/enrollmentEn";
const base = { completers: 90, centres: 5, screenedPerCentreMonth: 4, screenFailPct: 20, dropoutPct: 10, activationLagMonths: 2 };
describe("simulateEnrollment", () => {
  it("calcule randomisés, présélectionnés et durée", () => {
    const r = simulateEnrollment(base);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.randomised).toBe(100); expect(r.screened).toBe(125); expect(r.randomisedPerMonth).toBe(16); expect(r.monthsToTarget).toBe(9); }
  });
  it("sans délai ni échec", () => {
    const r = simulateEnrollment({ ...base, completers: 10, centres: 1, screenedPerCentreMonth: 5, screenFailPct: 0, dropoutPct: 0, activationLagMonths: 0 });
    expect(r.ok && r.monthsToTarget).toBe(2);
  });
  it("rejette les valeurs invalides", () => {
    expect(simulateEnrollment({ ...base, completers: 0 }).ok).toBe(false);
    expect(simulateEnrollment({ ...base, screenFailPct: 100 }).ok).toBe(false);
    expect(simulateEnrollment({ ...base, dropoutPct: -1 }).ok).toBe(false);
    expect(simulateEnrollment({ ...base, screenedPerCentreMonth: 0 }).ok).toBe(false);
    expect(simulateEnrollment({ ...base, activationLagMonths: 1.5 }).ok).toBe(false);
  });
  it("signale une cible hors de portée", () => {
    expect(simulateEnrollment({ ...base, completers: 100000, centres: 1, screenedPerCentreMonth: 0.01 }).ok).toBe(false);
  });
});

for (const [language, simulate] of [["FR", simulateEnrollment], ["EN", simulateEnrollmentEn]] as const) {
  describe(`recruitment threshold ${language}`, () => {
    const small = { completers: 1, centres: 1, screenedPerCentreMonth: 0.1, screenFailPct: 0, dropoutPct: 0, activationLagMonths: 0 };
    it.each([[0.1, 10], [0.09999999999999999, 11], [0.10000000000000002, 10]])("rate %s reaches the target in %s months", (rate, expected) => {
      const result = simulate({ ...small, screenedPerCentreMonth: rate });
      expect(result.ok && result.monthsToTarget).toBe(expected);
    });
    it("accounts for screening loss and activation without reaching the target early", () => {
      const result = simulate({ ...small, screenedPerCentreMonth: 0.2, screenFailPct: 50, activationLagMonths: 2 });
      expect(result.ok && result.monthsToTarget).toBe(12);
    });
    it("keeps the 240-month limit exact", () => {
      const onLimit = simulate({ ...small, completers: 24 });
      expect(onLimit.ok && onLimit.monthsToTarget).toBe(240);
      expect(simulate({ ...small, completers: 24, screenedPerCentreMonth: 0.09999999999999999 }).ok).toBe(false);
    });
    it("keeps the earlier 9- and 7-month results", () => {
      const a = simulate(base);
      const b = simulate({ completers: 41, centres: 3, screenedPerCentreMonth: 4, screenFailPct: 25, dropoutPct: 10, activationLagMonths: 1 });
      expect(a.ok && [a.randomised, a.screened, a.monthsToTarget]).toEqual([100, 125, 9]);
      expect(b.ok && [b.randomised, b.screened, b.monthsToTarget]).toEqual([46, 62, 7]);
    });
  });
}
