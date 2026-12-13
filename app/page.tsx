import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p>
        A simple desk for a welfare centre. Register families, add stock, give
        monthly ration and see the month&apos;s report.
      </p>

      <div className="card">
        <h2>Families</h2>
        <p>Register a family and see whether it is eligible for ration.</p>
        <Link className="button" href="/families">
          Open Families
        </Link>
      </div>

      <div className="card">
        <h2>Stock</h2>
        <p>Add what arrived and see which items are running low.</p>
        <Link className="button" href="/stock">
          Open Stock
        </Link>
      </div>

      <div className="card">
        <h2>Distribution day</h2>
        <p>Give the monthly package and print a slip number.</p>
        <Link className="button" href="/distribute">
          Open Distribution
        </Link>
      </div>

      <div className="card">
        <h2>Monthly report</h2>
        <p>See the month&apos;s totals and download them as a CSV file.</p>
        <Link className="button" href="/report">
          Open Report
        </Link>
      </div>

      <p className="muted">
        Data is saved in this browser, so it stays after a refresh.
      </p>
    </main>
  );
}
