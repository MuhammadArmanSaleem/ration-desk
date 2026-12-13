import { neon } from "@neondatabase/serverless";
import { ITEMS, type Area, type DeskData, type Family, type Item } from "./ration-desk";

type StoredDesk = {
  families: Family[];
  registrationOrder: string[];
  stock: Record<Item, number>;
  rations: Array<{
    slip: string;
    cnic: string;
    date: string;
    month: string;
    area?: Area;
    package: Record<Item, number>;
  }>;
  slipCounter: number;
};

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(url);
}

/**
 * Loads the full desk state from Neon Postgres.
 * Connects inside the function so builds/tests without DATABASE_URL succeed.
 */
export async function loadDesk(): Promise<DeskData> {
  const sql = getSql();

  const [familyRows, stockRows, rationRows, counterRows] = await Promise.all([
    sql`SELECT cnic, name, phone, area, members, income, status FROM families ORDER BY sort_order ASC`,
    sql`SELECT item, quantity FROM stock`,
    sql`SELECT slip, cnic, date, month, area, flour, rice, sugar, oil, daal FROM rations`,
    sql`SELECT value FROM slip_counter WHERE only_row = TRUE`,
  ]);

  const families: Family[] = familyRows.map((row) => ({
    cnic: String(row.cnic),
    name: String(row.name),
    phone: String(row.phone),
    area: row.area as Area,
    members: Number(row.members),
    income: Number(row.income),
    status: row.status as Family["status"],
  }));

  const registrationOrder = families.map((f) => f.cnic);

  const stock = Object.fromEntries(ITEMS.map((item) => [item, 0])) as Record<Item, number>;
  for (const row of stockRows) {
    const item = String(row.item) as Item;
    if (item in stock) {
      stock[item] = Number(row.quantity);
    }
  }

  const rations = rationRows.map((row) => ({
    slip: String(row.slip),
    cnic: String(row.cnic),
    date: String(row.date),
    month: String(row.month),
    ...(row.area ? { area: row.area as Area } : {}),
    package: {
      flour: Number(row.flour),
      rice: Number(row.rice),
      sugar: Number(row.sugar),
      oil: Number(row.oil),
      daal: Number(row.daal),
    },
  }));

  const slipCounter = counterRows.length > 0 ? Number(counterRows[0].value) : 0;

  return {
    families,
    registrationOrder,
    stock,
    rations,
    slipCounter,
  } satisfies StoredDesk;
}

/**
 * Saves the full desk state to Neon Postgres in a single transaction.
 */
export async function saveDesk(data: DeskData): Promise<void> {
  const sql = getSql();
  const desk = data as StoredDesk;

  const orderIndex = new Map<string, number>();
  (desk.registrationOrder ?? []).forEach((cnic, idx) => {
    orderIndex.set(cnic, idx);
  });

  await sql.transaction((tx) => {
    const queries = [
      tx`DELETE FROM rations`,
      tx`DELETE FROM families`,
    ];

    for (let i = 0; i < (desk.families ?? []).length; i++) {
      const f = desk.families[i];
      const sortOrder = orderIndex.get(f.cnic) ?? i;
      queries.push(
        tx`
          INSERT INTO families (cnic, name, phone, area, members, income, status, sort_order)
          VALUES (${f.cnic}, ${f.name}, ${f.phone}, ${f.area}, ${f.members}, ${f.income}, ${f.status}, ${sortOrder})
        `
      );
    }

    for (const item of ITEMS) {
      const qty = Number(desk.stock?.[item] ?? 0);
      queries.push(
        tx`
          INSERT INTO stock (item, quantity)
          VALUES (${item}, ${qty})
          ON CONFLICT (item) DO UPDATE SET quantity = EXCLUDED.quantity
        `
      );
    }

    for (const r of desk.rations ?? []) {
      queries.push(
        tx`
          INSERT INTO rations (slip, cnic, date, month, area, flour, rice, sugar, oil, daal)
          VALUES (
            ${r.slip},
            ${r.cnic},
            ${r.date},
            ${r.month},
            ${r.area ?? null},
            ${r.package.flour},
            ${r.package.rice},
            ${r.package.sugar},
            ${r.package.oil},
            ${r.package.daal}
          )
        `
      );
    }

    queries.push(
      tx`
        INSERT INTO slip_counter (only_row, value)
        VALUES (TRUE, ${Number(desk.slipCounter ?? 0)})
        ON CONFLICT (only_row) DO UPDATE SET value = EXCLUDED.value
      `
    );

    return queries;
  });
}
