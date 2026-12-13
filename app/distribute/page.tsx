"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ITEMS, maskCnic, type Item } from "@/lib/ration-desk";
import { useDesk } from "../useDesk";

const LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

type RationRow = {
  slip: string;
  cnic: string;
  date: string;
  package: Record<Item, number>;
};

function readRations(data: unknown): RationRow[] {
  if (data && typeof data === "object" && "rations" in data) {
    const value = (data as { rations?: unknown }).rations;
    if (Array.isArray(value)) return value as RationRow[];
  }
  return [];
}

export default function DistributePage() {
  const { desk, ready, save, version } = useDesk();

  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [slip, setSlip] = useState<{ slip: string; name: string; date: string; package: Record<Item, number> } | null>(null);
  const [rations, setRations] = useState<RationRow[]>([]);

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    if (!desk) return;
    setRations(readRations(desk.getData()));
  }, [desk, ready, version]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
      setCnic("");
    } else {
      setSlip(null);
      setMessage({ kind: "error", text: result.error });
    }
    save();
  }

  if (!ready || !desk) {
    return <p className="muted">Loading…</p>;
  }

  const recent = [...rations].slice(-5).reverse();

  return (
    <section>
      <h1>Distribution day</h1>
      <p className="muted">
        Enter the CNIC and the date. The desk checks everything before it takes
        anything from the store room.
      </p>

      <form className="card form-row" onSubmit={handleSubmit} noValidate>
        <label>
          CNIC
          <input
            value={cnic}
            onChange={(event) => setCnic(event.target.value)}
            placeholder="42101-1234567-1"
          />
        </label>

        <label>
          Date
          <input
            value={date}
            onChange={(event) => setDate(event.target.value)}
            placeholder="2026-12-14"
          />
        </label>

        <div className="form-actions">
          <button type="submit">Give ration</button>
        </div>
      </form>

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
