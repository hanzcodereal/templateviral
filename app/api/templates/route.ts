import { NextRequest, NextResponse } from "next/server";
import { detail, search } from "@/lib/templateviral";

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const input = req.nextUrl.searchParams;
  try {
    const id = input.get("id");
    if (id) {
      if (!/^\d+$/.test(id)) return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
      return NextResponse.json(await detail(id));
    }
    const q = input.get("q")?.trim().slice(0, 80) || "";
    const app = input.get("app") || "";
    const offset = Math.max(0, Number(input.get("offset")) || 0);
    return NextResponse.json(await search(q, app === "capcut" || app === "alight-motion" ? app : "", offset));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
