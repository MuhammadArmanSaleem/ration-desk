import { describe, expect, it } from "vitest";
import {
  ITEMS,
  createRationDesk,
  type FamilyInput,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

const SMALL: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

const LARGE: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

const ELIGIBLE = "42101-1111111-1";
const SECOND = "42202-2222222-2";
const THIRD = "42303-3333333-3";

function family(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Rashid Ali",
    cnic: ELIGIBLE,
    phone: "03001234567",
    area: "Orangi",
    members: 1,
    income: 0,
    ...overrides,
  };
}

function fill(desk: RationDesk, stock: Record<Item, number>) {
  for (const item of ITEMS) {
    const result = desk.addStock(item, stock[item]);
    expect(result.ok, `adding ${stock[item]} of ${item} should work`).toBe(true);
  }
}

function multiply(pkg: Record<Item, number>, times: number): Record<Item, number> {
  return {
    flour: pkg.flour * times,
    rice: pkg.rice * times,
    sugar: pkg.sugar * times,
    oil: pkg.oil * times,
    daal: pkg.daal * times,
  };
}

function deskWith(input: FamilyInput, stock: Record<Item, number> = multiply(LARGE, 3)) {
  const desk = createRationDesk();
  const added = desk.registerFamily(input);
  expect(added.ok, "the test family should register").toBe(true);
  fill(desk, stock);
  return desk;
}

function data(desk: RationDesk) {
  return desk.getData() as {
    rations: Array<{
      cnic: string;
      date: string;
      month: string;
      slip: string;
      package: Record<Item, number>;
      area?: string;
    }>;
    slipCounter: number;
  };
}

function expectRefused(result: { ok: boolean; error?: string }, message?: string) {
  expect(result.ok).toBe(false);
  if (!result.error) throw new Error("expected a clear refusal message");
  expect(result.error.length).toBeGreaterThan(0);
  if (message) expect(result.error.toLowerCase()).toContain(message);
}

describe("Feature 3: Distribution day", () => {
  it("R16-a: an eligible family gets ration", () => {
    const desk = deskWith(family());
    const result = desk.distribute(ELIGIBLE, "2026-12-14");
    expect(result).toMatchObject({ ok: true, slip: "RD-0001" });
    if (!result.ok) throw new Error("expected a successful ration");
    expect(result.package).toEqual(SMALL);
  });

  it("R16-b: a review family is refused and nothing changes", () => {
    const desk = deskWith(family({ income: 10000 }));
    const before = desk.getStock();
    expectRefused(desk.distribute(ELIGIBLE, "2026-12-14"), "not eligible");
    expect(desk.getStock()).toEqual(before);
    expect(data(desk).rations).toHaveLength(0);
    expect(data(desk).slipCounter).toBe(0);
  });

  it("R16-c: a not-eligible family is refused and nothing changes", () => {
    const desk = deskWith(family({ income: 20000 }));
    const before = desk.getStock();
    expectRefused(desk.distribute(ELIGIBLE, "2026-12-14"), "not eligible");
    expect(desk.getStock()).toEqual(before);
    expect(data(desk).rations).toHaveLength(0);
  });

  it("R17-a: an unregistered CNIC is refused", () => {
    const desk = deskWith(family());
    const before = desk.getStock();
    expectRefused(desk.distribute("99999-9999999-9", "2026-12-14"), "not registered");
    expect(desk.getStock()).toEqual(before);
    expect(data(desk).rations).toHaveLength(0);
  });

  it("R17-b: an unregistered CNIC is refused before the stock check", () => {
    const desk = createRationDesk();
    expectRefused(desk.distribute("99999-9999999-9", "2026-12-14"), "not registered");
  });

  it("R18-a: the first ration in a month is accepted", () => {
    const desk = deskWith(family());
    expect(desk.distribute(ELIGIBLE, "2026-12-14").ok).toBe(true);
  });

  it("R18-b: a second ration in the same month is refused", () => {
    const desk = deskWith(family());
    expect(desk.distribute(ELIGIBLE, "2026-12-14").ok).toBe(true);
    const afterFirst = desk.getStock();
    expectRefused(desk.distribute(ELIGIBLE, "2026-12-20"), "already got ration this month");
    expect(desk.getStock()).toEqual(afterFirst);
    expect(data(desk).rations).toHaveLength(1);
  });

  it("R18-c: 31 December and 1 January are different months", () => {
    const desk = deskWith(family());
    expect(desk.distribute(ELIGIBLE, "2026-12-31").ok).toBe(true);
    const second = desk.distribute(ELIGIBLE, "2027-01-01");
    expect(second).toMatchObject({ ok: true, slip: "RD-0002" });
  });

  it("R18-d: the first day and the last day of a month are the same month", () => {
    const desk = deskWith(family());
    expect(desk.distribute(ELIGIBLE, "2026-12-01").ok).toBe(true);
    expectRefused(desk.distribute(ELIGIBLE, "2026-12-31"), "already got ration this month");
  });

  it("R18-e: another family is not blocked", () => {
    const desk = deskWith(family());
    desk.registerFamily(family({ cnic: SECOND, phone: "03111234567" }));
    expect(desk.distribute(ELIGIBLE, "2026-12-14").ok).toBe(true);
    const second = desk.distribute(SECOND, "2026-12-14");
    expect(second).toMatchObject({ ok: true, slip: "RD-0002" });
  });

  it("R19-a: a 1-member family gets Small", () => {
    const desk = deskWith(family({ members: 1 }), SMALL);
    const result = desk.distribute(ELIGIBLE, "2026-12-14");
    if (!result.ok) throw new Error("expected a successful ration");
    expect(result.package).toEqual(SMALL);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-b: a 5-member family gets Large", () => {
    const desk = deskWith(family({ members: 5 }), LARGE);
    const result = desk.distribute(ELIGIBLE, "2026-12-14");
    if (!result.ok) throw new Error("expected a successful ration");
    expect(result.package).toEqual(LARGE);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-c: exactly 4 members gets Small", () => {
    const desk = deskWith(family({ members: 4 }), SMALL);
    const result = desk.distribute(ELIGIBLE, "2026-12-14");
    if (!result.ok) throw new Error("expected a successful ration");
    expect(result.package).toEqual(SMALL);
  });

  it("R19-d: exactly 5 members gets Large", () => {
    const desk = deskWith(family({ members: 5 }), LARGE);
    const result = desk.distribute(ELIGIBLE, "2026-12-14");
    if (!result.ok) throw new Error("expected a successful ration");
    expect(result.package).toEqual(LARGE);
  });

  it("R19-e: one short item refuses the whole ration", () => {
    const desk = (() => {
      const inner = createRationDesk();
      inner.registerFamily(family({ members: 5 }));
      fill(inner, { ...LARGE, flour: 19 });
      return inner;
    })();
    const before = desk.getStock();
    expectRefused(desk.distribute(ELIGIBLE, "2026-12-14"), "stock");
    expect(desk.getStock()).toEqual(before);
    expect(data(desk).slipCounter).toBe(0);
  });

  it("R19-f: exactly one package is enough", () => {
    const desk = deskWith(family({ members: 5 }), LARGE);
    const result = desk.distribute(ELIGIBLE, "2026-12-14");
    expect(result.ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R20-a: stock goes down by the package", () => {
    const desk = deskWith(family({ members: 1 }), multiply(SMALL, 3));
    expect(desk.distribute(ELIGIBLE, "2026-12-14").ok).toBe(true);
    expect(desk.getStock()).toEqual(multiply(SMALL, 2));
  });

  it("R20-b: two rations take two packages", () => {
    const desk = deskWith(family({ members: 1 }), multiply(SMALL, 3));
    desk.registerFamily(family({ cnic: SECOND, phone: "03111234567" }));
    desk.distribute(ELIGIBLE, "2026-12-14");
    desk.distribute(SECOND, "2026-12-14");
    expect(desk.getStock()).toEqual(multiply(SMALL, 1));
  });

  it("R21-a: the first slip is RD-0001", () => {
    const desk = deskWith(family());
    expect(desk.distribute(ELIGIBLE, "2026-12-14")).toMatchObject({ slip: "RD-0001" });
  });

  it("R21-b: the next slip is RD-0002", () => {
    const desk = deskWith(family());
    desk.registerFamily(family({ cnic: SECOND, phone: "03111234567" }));
    expect(desk.distribute(ELIGIBLE, "2026-12-14")).toMatchObject({ slip: "RD-0001" });
    expect(desk.distribute(SECOND, "2026-12-14")).toMatchObject({ slip: "RD-0002" });
  });

  it("R21-c: a refusal uses no slip number", () => {
    const desk = deskWith(family({ income: 10000 }));
    expectRefused(desk.distribute(ELIGIBLE, "2026-12-14"));
    desk.registerFamily(family({ cnic: THIRD, phone: "03211234567" }));
    expect(desk.distribute(THIRD, "2026-12-14")).toMatchObject({ slip: "RD-0001" });
  });

  it("R21-d: the slip count survives save and load", () => {
    const desk = deskWith(family());
    desk.registerFamily(family({ cnic: SECOND, phone: "03111234567" }));
    desk.distribute(ELIGIBLE, "2026-12-14");
    const reloaded = createRationDesk(data(desk));
    expect(reloaded.distribute(SECOND, "2026-12-14")).toMatchObject({ slip: "RD-0002" });
  });

  it("R21-e: the slip count does not reset in a new month", () => {
    const desk = deskWith(family());
    desk.distribute(ELIGIBLE, "2026-12-14");
    expect(desk.distribute(ELIGIBLE, "2027-01-14")).toMatchObject({ slip: "RD-0002" });
  });

  it("R22-a: a success writes one ration record", () => {
    const desk = deskWith(family({ members: 5 }));
    desk.distribute(ELIGIBLE, "2026-12-14");
    expect(data(desk).rations).toEqual([
      {
        cnic: ELIGIBLE,
        date: "2026-12-14",
        month: "2026-12",
        slip: "RD-0001",
        package: LARGE,
        area: "Orangi",
      },
    ]);
  });

  it("R22-b: refusals write no record", () => {
    const desk = deskWith(family({ income: 10000 }));
    expectRefused(desk.distribute(ELIGIBLE, "2026-12-14"));
    expectRefused(desk.distribute("99999-9999999-9", "2026-12-14"));
    expect(data(desk).rations).toHaveLength(0);
    expect(data(desk).slipCounter).toBe(0);
  });

  it("R23-a: a broken date is refused", () => {
    const desk = deskWith(family());
    const before = desk.getStock();
    expectRefused(desk.distribute(ELIGIBLE, "2026-02-30"));
    expectRefused(desk.distribute(ELIGIBLE, "14-12-2026"));
    expect(desk.getStock()).toEqual(before);
    expect(data(desk).rations).toHaveLength(0);
  });
});
