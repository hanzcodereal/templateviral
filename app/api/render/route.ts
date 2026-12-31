import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { api, BASE, HEADERS } from "@/lib/protocol";

export const maxDuration = 60;

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function call(path: string, method = "GET", body?: object): Promise<any> {
  const res = await fetch(BASE + path, {
    method,
    cache: "no-store",
    headers: { ...HEADERS, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || `TemplateViral menolak permintaan (HTTP ${res.status})`);
  return data;
}

export async function GET(req: NextRequest) {
  const job = req.nextUrl.searchParams.get("job") || "";
  if (!/^[\w-]{1,64}$/.test(job)) return fail("Job tidak valid");
  try {
    const st = await call(`/api/render/jobs/${job}`);
    return NextResponse.json({
      state: st.state,
      error: st.error || null,
      url: st.state === "done" ? `${BASE}/api/render/jobs/${job}/result` : null,
    });
  } catch (e) {
    return fail((e as Error).message, 502);
  }
}

async function upload(req: NextRequest) {
  const file = (await req.formData()).get("photo");
  if (!(file instanceof File) || !file.type.startsWith("image/")) return fail("File harus berupa foto");
  if (file.size > 4_000_000) return fail("Foto terlalu besar, maksimal 4 MB");
  const buf = Buffer.from(await file.arrayBuffer());
  const sha = createHash("sha256").update(buf).digest("hex");
  const { missing = [] } = await call("/api/render/blobs/check", "POST", { hashes: [sha] });
  if (missing.includes(sha)) {
    const up = await fetch(`${BASE}/api/render/blobs/${sha}`, {
      method: "PUT",
      headers: { ...HEADERS, "content-type": "application/octet-stream" },
      body: new Uint8Array(buf),
    });
    if (!up.ok) return fail(`Upload foto gagal (HTTP ${up.status})`, 502);
  }
  return NextResponse.json({ sha });
}

async function createJob(req: NextRequest) {
  const { templateId, res, photos } = await req.json();
  const valid = /^\d+$/.test(String(templateId)) && Array.isArray(photos) && photos.length && photos.every((p: any) => /^[a-f0-9]{64}$/.test(p?.sha));
  if (!valid) return fail("Data render tidak valid");

  const info = await api(`/api/t/${templateId}/job`);
  const defs: any[] = info.slots || [];
  if (!defs.length) return fail("Template ini tidak punya slot foto");

  const scene = info.scene || info.meta || {};
  const srcW = Number(scene.width) || 720;
  const srcH = Number(scene.height) || 1280;
  const fps = Number(scene.fps) || 60;
  const target = [480, 720, 1080].includes(res) ? res : 720;
  const short = Math.min(srcW, srcH);
  const scale = target < short || info.engine === "am" ? target / short : 1;
  const width = Math.max(2, Math.round(srcW * scale) & ~1);
  const height = Math.max(2, Math.round(srcH * scale) & ~1);
  const bitrate = Math.max(1_500_000, Math.min(20_000_000, Math.round(width * height * fps * 0.14)));

  const slots = Object.fromEntries(
    defs.map((s, i) => [
      s.key,
      { sha: photos[i % photos.length].sha, kind: "image", info: { kind: "image" }, crop: null, trimStartSec: 0, type: "image/jpeg", name: `foto-${i + 1}.jpg` },
    ]),
  );

  const job = await call("/api/render/jobs", "POST", {
    templateId: String(templateId),
    mode: "export",
    output: { width, height, fps, bitrate, audioBitrate: 192_000 },
    slots,
    texts: {},
  });
  return NextResponse.json({ job: String(job.id) });
}

export async function POST(req: NextRequest) {
  try {
    const isUpload = req.headers.get("content-type")?.startsWith("multipart/");
    return await (isUpload ? upload(req) : createJob(req));
  } catch (e) {
    return fail((e as Error).message, 502);
  }
}
