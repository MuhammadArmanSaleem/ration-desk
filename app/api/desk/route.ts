import { NextResponse } from "next/server";
import { loadDesk, saveDesk } from "@/lib/db";
import { createRationDesk } from "@/lib/ration-desk";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await loadDesk();
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Database unavailable" },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  let validatedData: unknown;
  try {
    const desk = createRationDesk(body);
    validatedData = desk.getData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid desk data" },
      { status: 400 }
    );
  }

  try {
    await saveDesk(validatedData);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Database unavailable" },
      { status: 503 }
    );
  }
}
