import {
  AREAS,
  ITEMS,
  maskCnic,
  type Item,
  type MonthlyReport,
} from "@/lib/ration-desk";

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour (kg)",
  rice: "Rice (kg)",
  sugar: "Sugar (kg)",
  oil: "Oil (litres)",
  daal: "Daal (kg)",
};

/** R26: the report as CSV text, ready to download. */
export function buildCsv(report: MonthlyReport, month: string): string {
  const lines: string[] = [];

  lines.push(`Monthly report,${month}`);
  lines.push(`Families served,${report.familiesServed}`);
  lines.push("");

  lines.push("By area,Count");
  for (const area of AREAS) {
    lines.push(`${area},${report.byArea[area]}`);
  }
  lines.push("");

  lines.push("Item used,Quantity");
  for (const item of ITEMS) {
    lines.push(`${ITEM_LABELS[item]},${report.stockUsed[item]}`);
  }
  lines.push("");

  lines.push("Eligible families not served,CNIC");
  if (report.notServed.length === 0) {
    lines.push("None,");
  } else {
    for (const cnic of report.notServed) {
      lines.push(`${maskCnic(cnic)},`);
    }
  }

  return `${lines.join("\r\n")}\r\n`;
}

/** R26-b: the download file name for a month. */
export function reportFileName(month: string): string {
  return `ration-report-${month}.csv`;
}
