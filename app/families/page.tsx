"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AREAS,
  maskCnic,
  type Family,
  type Status,
} from "@/lib/ration-desk";
import { useDesk } from "../useDesk";

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not eligible",
};

function readFamilies(data: unknown): Family[] {
  if (data && typeof data === "object" && "families" in data) {
    const value = (data as { families?: unknown }).families;
    if (Array.isArray(value)) return value as Family[];
  }
  return [];
}

export default function FamiliesPage() {
  const { desk, ready, save, version } = useDesk();

  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("4");
  const [income, setIncome] = useState("20000");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);

  useEffect(() => {
    if (!desk) return;
    setFamilies(readFamilies(desk.getData()));
  }, [desk, ready, version]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!desk) return;

    const result = desk.registerFamily({
      name,
      cnic,
      phone,
      area,
      members: Number(members),
      income: Number(income),
    });

    if (result.ok) {
      setMessage({
        kind: "ok",
        text: `Family registered. Status: ${STATUS_LABELS[result.status]}.`,
      });
      setName("");
      setCnic("");
      setPhone("");
      setMembers("4");
      setIncome("20000");
    } else {
      setMessage({ kind: "error", text: result.error });
    }

    save();
  }

  if (!ready || !desk) {
    return <p className="muted">Loading…</p>;
  }

  return (
    <section>
      <h1>Families</h1>
      <p className="muted">
        Register a family. The full CNIC is never shown on this screen.
      </p>

      <form className="card grid" onSubmit={handleSubmit} noValidate>
        <label>
          Head of the family
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Rashid Ali"
          />
        </label>

        <label>
          CNIC
          <input
            value={cnic}
            onChange={(event) => setCnic(event.target.value)}
            placeholder="42101-1234567-1"
          />
        </label>

        <label>
          Phone
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="03001234567"
          />
        </label>

        <label>
          Area
          <select value={area} onChange={(event) => setArea(event.target.value)}>
            {AREAS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Members
          <input
            type="number"
            min="1"
            max="20"
            step="1"
            value={members}
            onChange={(event) => setMembers(event.target.value)}
          />
        </label>

        <label>
          Monthly income (Rs)
          <input
            type="number"
            min="0"
            step="1"
            value={income}
            onChange={(event) => setIncome(event.target.value)}
          />
        </label>

        <div className="form-actions">
          <button type="submit">Register family</button>
        </div>
      </form>

      {message ? (
        <p className={message.kind === "ok" ? "ok" : "error"} role="status">
          {message.text}
        </p>
      ) : null}

      <h2>Registered families</h2>
      {families.length === 0 ? (
        <p className="muted">No families yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>CNIC</th>
              <th>Area</th>
              <th>Members</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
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
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
