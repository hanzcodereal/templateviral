import { NextRequest } from "next/server";
import { BASE, HEADERS } from "@/lib/protocol";

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!/^\d+$/.test(id)) return new Response("ID tidak valid", { status: 400 });
  const res = await fetch(`${BASE}/api/t/${id}/preview.mp4`, { headers: HEADERS }).catch(() => null);
  if (!res?.ok) return new Response("Video tidak bisa diambil", { status: 502 });
  return new Response(res.body, {
    headers: { "content-type": "video/mp4", "content-disposition": `attachment; filename="template-${id}.mp4"` },
  });
}
