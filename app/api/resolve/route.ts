import { NextRequest, NextResponse } from "next/server";
import { resolveLink } from "@/lib/templateviral";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    return NextResponse.json({ presets: await resolveLink(String(url || "").trim().slice(0, 500)) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
