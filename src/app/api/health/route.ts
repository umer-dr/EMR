import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    await sql("select 1 as ok");
    return NextResponse.json({ ok: true, db: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, db: false, error: error instanceof Error ? error.message : "db error" },
      { status: 500 },
    );
  }
}
