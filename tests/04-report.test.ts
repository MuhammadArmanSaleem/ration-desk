import { describe, expect, it } from "vitest";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  type Area,
  type FamilyInput,
  type Item,
  type MonthlyReport,
  type RationDesk,
} from "@/lib/ration-desk";
import { buildCsv, reportFileName } from "@/app/report/csv";

const A = "42101-1111111-1";
const B = "42202-2222222-2";
const C = "42303-3333333-3";
const REVIEW = "42404-4444444-4";
const NOT_ELIGIBLE = "42505-5555555-5";

const LARGE_STOCK: Record<Item, number> = {
  flour: 1000,
  rice: 500,
  sugar: 200,
  oil: 200,
  daal: 200,
};

function family(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Rashid Ali",
    cnic: A,
    phone: "03001234567",
    area: "Orangi",
    members: 1,
    income: 0,
    ...overrides,
  };
}

function emptyAreas(): Record<Area, number> {
  return AREAS.reduce(
    (result, area) => ({ ...result, [area]: 0 }),
    {} as Record<Area, number>,
  );
}

function emptyItems(): Record<Item, number> {
  return ITEMS.reduce(
    (result, item) => ({ ...result, [item]: 0 }),
    {} as Record<Item, number>,
  );
}

function makeDesk(): RationDesk {
  const desk = createRationDesk();
  for (const item of ITEMS) {
    expect(desk.addStock(item, LARGE_STOCK[item]).ok).toBe(true);
  }
  return desk;
}

function register(desk: RationDesk, input: FamilyInput) {
  const result = desk.registerFamily(input);
  expect(result.ok, `registering ${input.cnic} should work`).toBe(true);
}

function report(desk: RationDesk, month: string): MonthlyReport {
  return desk.getMonthlyReport(month);
}

describe("Feature 4: Monthly report", () => {
  it("R22-a: two rations in a month are counted", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A, members: 1 }));
    register(desk, family({ cnic: B, phone: "03111234567", members: 5, area: "Lyari" }));
    desk.distribute(A, "2026-12-14");
    desk.distribute(B, "2026-12-15");
    expect(report(desk, "2026-12").familiesServed).toBe(2);
  });

  it("R22-b: another month is not counted", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A }));
    register(desk, family({ cnic: C, phone: "03211234567" }));
    desk.distribute(A, "2026-12-14");
    desk.distribute(C, "2027-01-14");
    expect(report(desk, "2026-12").familiesServed).toBe(1);
  });

  it("R22-c: an empty month is 0", () => {
    const desk = makeDesk();
    register(desk, family());
    expect(report(desk, "2026-12").familiesServed).toBe(0);
  });

  it("R23-a: every area is present", () => {
    const desk = makeDesk();
    assertAreas(report(desk, "2026-12").byArea);
  });

  it("R23-b: rations are counted per area", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A, area: "Orangi" }));
    register(desk, family({ cnic: B, phone: "03111234567", area: "Lyari" }));
    register(desk, family({ cnic: C, phone: "03211234567", area: "Lyari" }));
    desk.distribute(A, "2026-12-14");
    desk.distribute(B, "2026-12-14");
    desk.distribute(C, "2026-12-14");
    expect(report(desk, "2026-12").byArea).toEqual({
      ...emptyAreas(),
      Orangi: 1,
      Lyari: 2,
    });
  });

  it("R24-a: Small plus Large adds up", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A, members: 1 }));
    register(desk, family({ cnic: B, phone: "03111234567", members: 5 }));
    desk.distribute(A, "2026-12-14");
    desk.distribute(B, "2026-12-15");
    expect(report(desk, "2026-12").stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R24-b: only the chosen month's packages count", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A }));
    register(desk, family({ cnic: B, phone: "03111234567" }));
    desk.distribute(A, "2026-12-14");
    desk.distribute(B, "2027-01-14");
    expect(report(desk, "2026-12").stockUsed).toEqual({
      ...emptyItems(),
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("R24-c: an empty month uses 0 of every item", () => {
    const desk = makeDesk();
    register(desk, family());
    expect(report(desk, "2026-12").stockUsed).toEqual(emptyItems());
  });

  it("R25-a: eligible families not served are listed in order", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A }));
    register(desk, family({ cnic: B, phone: "03111234567" }));
    register(desk, family({ cnic: C, phone: "03211234567" }));
    desk.distribute(A, "2026-12-14");
    expect(report(desk, "2026-12").notServed).toEqual([B, C]);
  });

  it("R25-b: a served family is not listed", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A }));
    register(desk, family({ cnic: B, phone: "03111234567" }));
    desk.distribute(A, "2026-12-14");
    expect(report(desk, "2026-12").notServed).not.toContain(A);
  });

  it("R25-c: review and not-eligible families are never listed", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: REVIEW, income: 10000 }));
    register(desk, family({ cnic: NOT_ELIGIBLE, phone: "03111234567", income: 20000 }));
    expect(report(desk, "2026-12").notServed).toEqual([]);
  });

  it("R25-d: served last month still appears this month", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A }));
    desk.distribute(A, "2026-12-14");
    expect(report(desk, "2027-01").notServed).toEqual([A]);
  });

  it("R25-e: an empty month lists every eligible family", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A }));
    register(desk, family({ cnic: B, phone: "03111234567" }));
    register(desk, family({ cnic: REVIEW, phone: "03211234567", income: 10000 }));
    expect(report(desk, "2026-12").notServed).toEqual([A, B]);
  });

  it("R26-a: the CSV has the four parts in order", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A }));
    register(desk, family({ cnic: B, phone: "03111234567" }));
    desk.distribute(A, "2026-12-14");
    const csv = buildCsv(report(desk, "2026-12"), "2026-12");

    const summary = csv.indexOf("Monthly report");
    const area = csv.indexOf("By area");
    const items = csv.indexOf("Item used");
    const notServed = csv.indexOf("Eligible families not served");
    expect(summary).toBeGreaterThan(-1);
    expect(area).toBeGreaterThan(summary);
    expect(items).toBeGreaterThan(area);
    expect(notServed).toBeGreaterThan(items);
    expect(csv).toContain("2026-12");
    expect(csv).toContain("Families served,1");
    expect(csv).toContain("42202-*******-2");
  });

  it("R26-b: the file name uses the month", () => {
    expect(reportFileName("2026-12")).toBe("ration-report-2026-12.csv");
  });

  it("R26-c: the CSV masks the CNIC", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A }));
    const csv = buildCsv(report(desk, "2026-12"), "2026-12");
    expect(csv).toContain("42101-*******-1");
    expect(csv).not.toContain("42101-1111111-1");
  });

  it("R27-a: a bad month returns an empty report", () => {
    const desk = makeDesk();
    register(desk, family({ cnic: A }));
    for (const month of ["2026-13", "12-2026", ""]) {
      const empty = report(desk, month);
      expect(empty.familiesServed).toBe(0);
      expect(empty.notServed).toEqual([]);
      assertAreas(empty.byArea);
      expect(empty.stockUsed).toEqual(emptyItems());
    }
  });
});

function assertAreas(byArea: Record<Area, number>) {
  expect(Object.keys(byArea).sort()).toEqual([...AREAS].sort());
  for (const area of AREAS) expect(byArea[area]).toBe(0);
}
