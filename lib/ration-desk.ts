/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = Omit<FamilyInput, "area"> & {
  area: Area;
  status: Status;
};

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** A successful ration. Stored for the monthly report. */
type RationRecord = {
  cnic: string;
  date: string;
  month: string;
  slip: string;
  package: Record<Item, number>;
  area?: Area;
};

/** What the desk keeps between actions. */
type DeskState = {
  families: Family[];
  registrationOrder: string[];
  stock: Record<Item, number>;
  rations: RationRecord[];
  slipCounter: number;
};

const CNIC_PATTERN = /^\d{5}-\d{7}-\d{1}$/;
const PHONE_PATTERN = /^03\d{9}$/;

/** An item is low when it is below one Large package. */
const LOW_STOCK: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

/** R13: the ration package depends on family size. */
const SMALL_PACKAGE: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

const LARGE_PACKAGE: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

function packageFor(members: number): Record<Item, number> {
  return members <= 4 ? SMALL_PACKAGE : LARGE_PACKAGE;
}

/** R22 to R25: a report with every area and every item at 0. */
function emptyReport(): MonthlyReport {
  const byArea = {} as Record<Area, number>;
  for (const area of AREAS) byArea[area] = 0;
  const stockUsed = {} as Record<Item, number>;
  for (const item of ITEMS) stockUsed[item] = 0;
  return { familiesServed: 0, byArea, stockUsed, notServed: [] };
}

/** R23: only a real date in the shape YYYY-MM-DD is accepted. */
function isRealDate(date: unknown): date is string {
  if (typeof date !== "string" || !DATE_PATTERN.test(date)) return false;
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function emptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function emptyState(): DeskState {
  return {
    families: [],
    registrationOrder: [],
    stock: emptyStock(),
    rations: [],
    slipCounter: 0,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isArea(value: unknown): value is Area {
  return typeof value === "string" && (AREAS as readonly string[]).includes(value);
}

function isStatus(value: unknown): value is Status {
  return value === "eligible" || value === "review" || value === "not_eligible";
}

function toFamily(value: unknown): Family | undefined {
  if (!isRecord(value)) return undefined;
  const { name, cnic, phone, area, members, income, status } = value;
  if (
    typeof name !== "string" ||
    typeof cnic !== "string" ||
    typeof phone !== "string" ||
    !isArea(area) ||
    typeof members !== "number" ||
    !Number.isInteger(members) ||
    members < 1 ||
    members > 20 ||
    typeof income !== "number" ||
    !Number.isInteger(income) ||
    income < 0 ||
    !isStatus(status)
  ) {
    return undefined;
  }
  return { name, cnic, phone, area, members, income, status };
}

function toPackage(value: unknown): Record<Item, number> | undefined {
  if (!isRecord(value)) return undefined;
  const result = emptyStock();
  for (const item of ITEMS) {
    const quantity = value[item];
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 0) {
      return undefined;
    }
    result[item] = quantity;
  }
  return result;
}

function toRation(value: unknown): RationRecord | undefined {
  if (!isRecord(value)) return undefined;
  const { cnic, date, month, slip, area } = value;
  if (
    typeof cnic !== "string" ||
    typeof date !== "string" ||
    typeof month !== "string" ||
    typeof slip !== "string"
  ) {
    return undefined;
  }
  const pkg = toPackage(value.package);
  if (!pkg) return undefined;
  return { cnic, date, month, slip, package: pkg, ...(isArea(area) ? { area } : {}) };
}

function maxSlip(rations: RationRecord[]): number {
  let max = 0;
  for (const ration of rations) {
    const match = /^RD-(\d+)$/.exec(ration.slip);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return max;
}

function loadState(saved: unknown): DeskState {
  const state = emptyState();
  if (!isRecord(saved)) return state;

  const rawFamilies = Array.isArray(saved.families) ? saved.families : [];
  const seen = new Set<string>();
  for (const raw of rawFamilies) {
    const family = toFamily(raw);
    if (family && !seen.has(family.cnic)) {
      state.families.push(family);
      seen.add(family.cnic);
    }
  }

  const rawOrder = Array.isArray(saved.registrationOrder) ? saved.registrationOrder : [];
  for (const cnic of rawOrder) {
    if (typeof cnic === "string" && seen.has(cnic) && !state.registrationOrder.includes(cnic)) {
      state.registrationOrder.push(cnic);
    }
  }
  for (const family of state.families) {
    if (!state.registrationOrder.includes(family.cnic)) {
      state.registrationOrder.push(family.cnic);
    }
  }

  if (isRecord(saved.stock)) {
    for (const item of ITEMS) {
      const quantity = saved.stock[item];
      if (typeof quantity === "number" && Number.isInteger(quantity) && quantity >= 0) {
        state.stock[item] = quantity;
      }
    }
  }

  const rawRations = Array.isArray(saved.rations) ? saved.rations : [];
  for (const raw of rawRations) {
    const ration = toRation(raw);
    if (ration) state.rations.push(ration);
  }

  if (
    typeof saved.slipCounter === "number" &&
    Number.isInteger(saved.slipCounter) &&
    saved.slipCounter >= 0
  ) {
    state.slipCounter = saved.slipCounter;
  } else {
    state.slipCounter = maxSlip(state.rations);
  }

  return state;
}

function statusFor(income: number, members: number): Status {
  if (income <= 8000 * members) return "eligible";
  if (income <= 12000 * members) return "review";
  return "not_eligible";
}

function validateFamily(
  input: FamilyInput,
  families: Map<string, Family>,
): string | undefined {
  if (!input || typeof input !== "object") {
    return "Family details are missing.";
  }
  if (typeof input.name !== "string" || input.name.trim() === "") {
    return "Name of the head of the family is required.";
  }
  if (typeof input.cnic !== "string" || !CNIC_PATTERN.test(input.cnic)) {
    return "CNIC must look like 42101-1234567-1.";
  }
  if (typeof input.phone !== "string" || !PHONE_PATTERN.test(input.phone)) {
    return "Phone must be 11 digits and start with 03, like 03001234567.";
  }
  if (typeof input.area !== "string" || !isArea(input.area)) {
    return "Area must be one of Naya Nazimabad, Orangi, Korangi, Lyari or Malir.";
  }
  if (
    typeof input.members !== "number" ||
    !Number.isInteger(input.members) ||
    input.members < 1 ||
    input.members > 20
  ) {
    return "Members must be a whole number from 1 to 20.";
  }
  if (
    typeof input.income !== "number" ||
    !Number.isInteger(input.income) ||
    input.income < 0
  ) {
    return "Income must be a whole number of rupees, 0 or more.";
  }
  if (families.has(input.cnic)) {
    return "This CNIC is already registered.";
  }
  return undefined;
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  if (typeof cnic !== "string") return "";
  const parts = cnic.split("-");
  if (parts.length !== 3) {
    return cnic.replace(/\d/g, "*");
  }
  const [first, middle, last] = parts;
  return `${first}-${middle.replace(/\d/g, "*")}-${last}`;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const loaded = loadState(saved);
  const families = new Map<string, Family>(
    loaded.families.map((family) => [family.cnic, family]),
  );
  const registrationOrder = [...loaded.registrationOrder];
  const stock = { ...loaded.stock };
  const rations = loaded.rations.map((ration) => ({
    ...ration,
    package: { ...ration.package },
  }));
  let slipCounter = loaded.slipCounter;

  return {
    registerFamily(input) {
      const error = validateFamily(input, families);
      if (error) return { ok: false, error };

      const family: Family = {
        name: input.name.trim(),
        cnic: input.cnic,
        phone: input.phone,
        area: input.area as Area,
        members: input.members,
        income: input.income,
        status: statusFor(input.income, input.members),
      };

      families.set(family.cnic, family);
      registrationOrder.push(family.cnic);
      return { ok: true, status: family.status };
    },

    getFamily(cnic) {
      const family = families.get(cnic);
      return family ? { ...family } : undefined;
    },

    addStock(item, quantity) {
      if (typeof item !== "string" || !(ITEMS as readonly string[]).includes(item)) {
        return {
          ok: false,
          error: "Item must be one of flour, rice, sugar, oil or daal.",
        };
      }
      if (
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return {
          ok: false,
          error: "Quantity must be a whole number above 0.",
        };
      }

      stock[item as Item] += quantity;
      return { ok: true };
    },

    getStock() {
      return { ...stock };
    },

    getLowStockItems() {
      return ITEMS.filter((item) => stock[item] < LOW_STOCK[item]);
    },

    distribute(cnic, date) {
      if (!isRealDate(date)) {
        return {
          ok: false,
          error: "Date must be a real date in the shape YYYY-MM-DD, like 2026-12-14.",
        };
      }

      const family = families.get(cnic);
      if (!family) {
        return { ok: false, error: "This family is not registered." };
      }
      if (family.status !== "eligible") {
        return { ok: false, error: "This family is not eligible for ration." };
      }

      const month = date.slice(0, 7);
      if (rations.some((ration) => ration.cnic === cnic && ration.month === month)) {
        return {
          ok: false,
          error: "This family already got ration this month.",
        };
      }

      const pkg = packageFor(family.members);
      for (const item of ITEMS) {
        if (stock[item] < pkg[item]) {
          return { ok: false, error: "Not enough stock for this package." };
        }
      }

      for (const item of ITEMS) {
        stock[item] -= pkg[item];
      }
      slipCounter += 1;
      const slip = `RD-${String(slipCounter).padStart(4, "0")}`;

      rations.push({
        cnic,
        date,
        month,
        slip,
        package: { ...pkg },
        area: family.area,
      });

      return { ok: true, slip, package: { ...pkg } };
    },

    getMonthlyReport(month) {
      const result = emptyReport();
      if (typeof month !== "string" || !MONTH_PATTERN.test(month)) {
        return result;
      }

      const served = new Set<string>();
      for (const ration of rations) {
        if (ration.month !== month) continue;

        result.familiesServed += 1;
        served.add(ration.cnic);

        const area = ration.area ?? families.get(ration.cnic)?.area;
        if (area) result.byArea[area] += 1;

        for (const item of ITEMS) {
          result.stockUsed[item] += ration.package[item];
        }
      }

      result.notServed = registrationOrder.filter((cnic) => {
        const family = families.get(cnic);
        return family !== undefined && family.status === "eligible" && !served.has(cnic);
      });

      return result;
    },

    getData() {
      return {
        families: Array.from(families.values()).map((family) => ({ ...family })),
        registrationOrder: [...registrationOrder],
        stock: { ...stock },
        rations: rations.map((ration) => ({
          ...ration,
          package: { ...ration.package },
        })),
        slipCounter,
      };
    },
  };
}
