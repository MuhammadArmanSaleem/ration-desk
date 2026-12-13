import { describe, expect, it } from "vitest";
import { ITEMS, createRationDesk, type Item } from "@/lib/ration-desk";

function fullStock(overrides: Partial<Record<Item, number>> = {}) {
  return { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4, ...overrides };
}

function fill(desk: ReturnType<typeof createRationDesk>, stock: Record<Item, number>) {
  for (const item of ITEMS) {
    const result = desk.addStock(item, stock[item]);
    expect(result.ok, `adding ${stock[item]} of ${item} should work`).toBe(true);
  }
}

describe("Feature 2: Stock", () => {
  it("R11-a: a new desk has the five items at 0", () => {
    const desk = createRationDesk();
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R11-b: the stock has no other items", () => {
    const desk = createRationDesk();
    expect(Object.keys(desk.getStock()).sort()).toEqual([...ITEMS].sort());
  });

  it("R12-a: adding 50 flour is accepted", () => {
    const desk = createRationDesk();
    expect(desk.addStock("flour", 50)).toMatchObject({ ok: true });
    expect(desk.getStock().flour).toBe(50);
  });

  it("R12-b: adding to existing stock adds up", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 10);
    expect(desk.addStock("flour", 25)).toMatchObject({ ok: true });
    expect(desk.getStock().flour).toBe(35);
  });

  it("R12-c: adding 1 is accepted", () => {
    const desk = createRationDesk();
    expect(desk.addStock("daal", 1)).toMatchObject({ ok: true });
    expect(desk.getStock().daal).toBe(1);
  });

  it("R12-d: adding 0 is refused", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 5);
    const result = desk.addStock("rice", 0);
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected a refusal");
    expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock().rice).toBe(5);
  });

  it("R12-e: adding 2.5 is refused", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 5);
    expect(desk.addStock("rice", 2.5).ok).toBe(false);
    expect(desk.getStock().rice).toBe(5);
  });

  it("R12-f: adding -3 is refused", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 5);
    expect(desk.addStock("rice", -3).ok).toBe(false);
    expect(desk.getStock().rice).toBe(5);
  });

  it("R12-g: an unknown item name is refused", () => {
    const desk = createRationDesk();
    const result = desk.addStock("wheat", 10);
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected a refusal");
    expect(result.error.length).toBeGreaterThan(0);
  });

  it("R12-h: an unknown item changes no quantity", () => {
    const desk = createRationDesk();
    fill(desk, fullStock());
    const before = desk.getStock();
    expect(desk.addStock("wheat", 10).ok).toBe(false);
    expect(desk.getStock()).toEqual(before);
  });

  it("R14-a: an empty desk lists all five as low", () => {
    const desk = createRationDesk();
    expect(desk.getLowStockItems()).toEqual([...ITEMS]);
  });

  it("R14-b: one below every level lists all five", () => {
    const desk = createRationDesk();
    fill(desk, { flour: 19, rice: 9, sugar: 3, oil: 3, daal: 3 });
    expect(desk.getLowStockItems()).toEqual([...ITEMS]);
  });

  it("R14-c: exactly one Large package is not low", () => {
    const desk = createRationDesk();
    fill(desk, fullStock());
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-d: above the levels is not low", () => {
    const desk = createRationDesk();
    fill(desk, fullStock({ flour: 21, rice: 11, sugar: 5, oil: 5, daal: 5 }));
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-e: only the low item is listed", () => {
    const desk = createRationDesk();
    fill(desk, fullStock({ flour: 19 }));
    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R15-a: a new desk has no negative stock", () => {
    const desk = createRationDesk();
    for (const item of ITEMS) {
      expect(desk.getStock()[item]).toBeGreaterThanOrEqual(0);
    }
  });

  it("R15-b: a refused add leaves stock unchanged", () => {
    const desk = createRationDesk();
    fill(desk, fullStock());
    const before = desk.getStock();
    for (const quantity of [0, -3, 2.5]) {
      expect(desk.addStock("rice", quantity).ok).toBe(false);
    }
    expect(desk.getStock()).toEqual(before);
  });

  it("R15-c: negative saved stock starts at 0", () => {
    const desk = createRationDesk({
      stock: { flour: -5, rice: 3, sugar: 4, oil: 4, daal: 4 },
    });
    const stock = desk.getStock();
    expect(stock.flour).toBe(0);
    expect(stock.rice).toBe(3);
  });
});
