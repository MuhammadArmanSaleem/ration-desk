"use client";

import { useEffect, useState } from "react";
import {
  AREAS,
  ITEMS,
  maskCnic,
  type Item,
  type MonthlyReport,
} from "@/lib/ration-desk";
import { useDesk } from "../useDesk";
import { buildCsv, reportFileName } from "./csv";

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

function emptyReport(): MonthlyReport {
  const byArea = {} as MonthlyReport["byArea"];
  for (const area of AREAS) byArea[area] = 0;
  const stockUsed = {} as Record<Item, number>;
  for (const item of ITEMS) stockUsed[item] = 0;
  return { familiesServed: 0, byArea, stockUsed, notServed: [] };
}

export default function ReportPage() {
  const { desk, ready, version } = useDesk();

  const [month, setMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport | null>(null);

  useEffect(() => {
    setMonth(new Date().toISOString().slice(0, 7));
  }, []);

  useEffect(() => {
    if (!desk) return;
    setReport(desk.getMonthlyReport(month));
  }, [desk, ready, version, month]);

  const monthIsValid = MONTH_PATTERN.test(month);

  function download() {
    if (!desk || !monthIsValid) return;
    const csv = buildCsv(report ?? emptyReport(), month);
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = reportFileName(month);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  if (!ready || !desk || !report) {
    return <p className="muted">Loading…</p>;
  }

  return (
    <section>
      <h1>Monthly report</h1>
      <p className="muted">
        Families served, areas, stock used and the eligible families who did not
        come. Download it as a CSV file for Excel.
      </p>

      <div className="card form-row">
        <label>
          Month
          <input
            type="month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          />
        </label>
        <div className="form-actions">
          <button type="button" onClick={download} disabled={!monthIsValid}>
            Download CSV
          </button>
        </div>
      </div>

      {!monthIsValid ? (
        <p className="error" role="status">
          Choose a month, like 2026-12.
        </p>
      ) : null}

      <div className="card">
        <h2>Families served</h2>
        <p className="big-number">{report.familiesServed}</p>
      </div>

      <h2>By area</h2>
      <table>
        <thead>
          <tr>
            <th>Area</th>
            <th>Families served</th>
          </tr>
        </thead>
        <tbody>
          {AREAS.map((area) => (
            <tr key={area}>
              <td>{area}</td>
              <td>{report.byArea[area]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Item used</h2>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Quantity used</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item}>
              <td>{ITEM_LABELS[item]}</td>
              <td>{report.stockUsed[item]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Eligible families not served</h2>
      {report.notServed.length === 0 ? (
        <p className="muted">Every eligible family got ration this month.</p>
      ) : (
        <ul>
          {report.notServed.map((cnic) => (
            <li key={cnic}>{maskCnic(cnic)}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
