"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ITEMS, type Item } from "@/lib/ration-desk";
import { useDesk } from "../useDesk";

const LABELS: Record<Item, { name: string; unit: string }> = {
  flour: { name: "Flour", unit: "kg" },
  rice: { name: "Rice", unit: "kg" },
  sugar: { name: "Sugar", unit: "kg" },
  oil: { name: "Oil", unit: "litres" },
  daal: { name: "Daal", unit: "kg" },
};

export default function StockPage() {
  const { desk, ready, save, version } = useDesk();

  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("10");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [low, setLow] = useState<Item[]>([]);

  useEffect(() => {
    if (!desk) return;
    setStock(desk.getStock());
    setLow(desk.getLowStockItems());
  }, [desk, ready, version]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!desk) return;

    const result = desk.addStock(item, Number(quantity));
    if (result.ok) {
      setMessage({
        kind: "ok",
        text: `Added ${quantity} ${LABELS[item].unit} of ${LABELS[item].name.toLowerCase()}.`,
      });
      setQuantity("10");
    } else {
      setMessage({ kind: "error", text: result.error });
    }
    save();
  }

  if (!ready || !desk || !stock) {
    return <p className="muted">Loading…</p>;
  }

  return (
    <section>
      <h1>Stock</h1>
      <p className="muted">
        Add what arrived. An item is low when it is below one Large package.
      </p>

      <form className="card form-row" onSubmit={handleSubmit} noValidate>
        <label>
          Item
          <select
            value={item}
            onChange={(event) => setItem(event.target.value as Item)}
          >
            {ITEMS.map((option) => (
              <option key={option} value={option}>
                {LABELS[option].name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Quantity
          <input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </label>

        <div className="form-actions">
          <button type="submit">Add stock</button>
        </div>
      </form>

      {message ? (
        <p className={message.kind === "ok" ? "ok" : "error"} role="status">
          {message.text}
        </p>
      ) : null}

      {low.length > 0 ? (
        <p className="warning" role="status">
          Running low:{" "}
          {low.map((name) => LABELS[name].name.toLowerCase()).join(", ")}.
        </p>
      ) : (
        <p className="ok">Every item has enough stock.</p>
      )}

      <h2>In the store room</h2>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Quantity</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((name) => (
            <tr key={name}>
              <td>{LABELS[name].name}</td>
              <td>
                {stock[name]} {LABELS[name].unit}
              </td>
              <td>
                {low.includes(name) ? (
                  <span className="badge review">Low</span>
                ) : (
                  <span className="badge eligible">Enough</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
