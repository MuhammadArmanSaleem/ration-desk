"use client";

import { useEffect, useState } from "react";
import {
  ITEMS,
  maskCnic,
  type Family,
  type Item,
  type Status,
} from "@/lib/ration-desk";
import { useDesk } from "../useDesk";

const LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not eligible",
};

type RationRow = {
  slip: string;
  cnic: string;
  date: string;
  month: string;
};

function readFamilies(data: unknown): Family[] {
  if (data && typeof data === "object" && "families" in data) {
    const value = (data as { families?: unknown }).families;
    if (Array.isArray(value)) return value as Family[];
  }
  return [];
}

function readRations(data: unknown): RationRow[] {
  if (data && typeof data === "object" && "rations" in data) {
    const value = (data as { rations?: unknown }).rations;
    if (Array.isArray(value)) return value as RationRow[];
  }
  return [];
}

function matches(family: Family, query: string): boolean {
  if (!query) return true;
  const text = query.toLowerCase();
  if (family.name.toLowerCase().includes(text)) return true;
  if (family.area.toLowerCase().includes(text)) return true;
  if (maskCnic(family.cnic).toLowerCase().includes(text)) return true;

  const digits = text.replace(/\D/g, "");
  return digits.length > 0 && family.cnic.replace(/\D/g, "").includes(digits);
}

export default function DistributePage() {
  const { desk, ready, save, version } = useDesk();

  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [slip, setSlip] = useState<{ slip: string; name: string; date: string; package: Record<Item, number> } | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
  const [rations, setRations] = useState<RationRow[]>([]);

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    if (!desk) return;
    setFamilies(readFamilies(desk.getData()));
    setRations(readRations(desk.getData()));
  }, [desk, ready, version]);

  function give(cnic: string) {
    if (!desk) return;

    const result = desk.distribute(cnic, date);
    if (result.ok) {
      const family = desk.getFamily(cnic);
      setSlip({
        slip: result.slip,
        name: family ? family.name : "",
        date,
        package: result.package,
      });
      setMessage({ kind: "ok", text: "Ration given. Read the slip to the family." });
    } else {
      setSlip(null);
      setMessage({ kind: "error", text: result.error });
    }
    save();
  }

  if (!ready || !desk) {
    return <p className="muted">Loading…</p>;
  }

  const month = date.slice(0, 7);
  const served = new Set(
    rations.filter((ration) => ration.month === month).map((ration) => ration.cnic),
  );
  const visible = families.filter((family) => matches(family, search.trim()));
  const recent = [...rations].slice(-5).reverse();

  return (
    <section>
      <h1>Distribution day</h1>
      <p className="muted">
        Find the family by name or masked CNIC, then give the monthly package.
        The desk checks everything before it takes anything from the store room.
      </p>

      <div className="card form-row">
        <label>
          Date
          <input
            value={date}
            onChange={(event) => setDate(event.target.value)}
            placeholder="2026-12-14"
          />
        </label>

        <label>
          Find family
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, area or CNIC digits"
          />
        </label>
      </div>

      {message ? (
        <p className={message.kind === "ok" ? "ok" : "error"} role="status">
          {message.text}
        </p>
      ) : null}

      {slip ? (
        <div className="card slip" aria-live="polite">
          <h2>Slip {slip.slip}</h2>
          <p>
            <strong>{slip.name}</strong> · {slip.date}
          </p>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{LABELS[item]}</td>
                  <td>{slip.package[item]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <h2>Families</h2>
      {families.length === 0 ? (
        <p className="muted">No families registered yet. Register a family first.</p>
      ) : visible.length === 0 ? (
        <p className="muted">
          No family matches that search. Check the spelling, or register the
          family first.
        </p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>CNIC</th>
              <th>Area</th>
              <th>Members</th>
              <th>Status</th>
              <th>Ration</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((family) => (
              <tr key={family.cnic}>
                <td>{family.name}</td>
                <td>{maskCnic(family.cnic)}</td>
                <td>{family.area}</td>
                <td>{family.members}</td>
                <td>
                  <span className={`badge ${family.status}`}>
                    {STATUS_LABELS[family.status]}
                  </span>
                </td>
                <td>
                  {family.status !== "eligible" ? (
                    <span className="muted">No ration</span>
                  ) : served.has(family.cnic) ? (
                    <span className="muted">Got this month</span>
                  ) : (
                    <button type="button" onClick={() => give(family.cnic)}>
                      Give ration
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Recent rations</h2>
      {recent.length === 0 ? (
        <p className="muted">No ration has been given yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Slip</th>
              <th>CNIC</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((ration) => (
              <tr key={ration.slip}>
                <td>{ration.slip}</td>
                <td>{maskCnic(ration.cnic)}</td>
                <td>{ration.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
