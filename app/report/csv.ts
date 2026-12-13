import type { MonthlyReport } from "@/lib/ration-desk";

/** R26: the report as CSV text, ready to download. */
export function buildCsv(_report: MonthlyReport, _month: string): string {
  throw new Error("Not built yet");
}

/** R26-b: the download file name for a month. */
export function reportFileName(_month: string): string {
  throw new Error("Not built yet");
}
