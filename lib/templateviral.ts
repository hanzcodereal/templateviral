import { api, BASE, fail } from "./protocol";
import type { Catalog, Detail, Preset, Template } from "./types";

const APPS: Record<string, string> = { "alight-motion": "Alight Motion", capcut: "CapCut", am: "Alight Motion" };

function format(t: any): Template {
  const id = String(t.id);
  const root = `${BASE}/api/t/${encodeURIComponent(id)}`;
  return {
    id,
    title: t.title || `Template ${id}`,
    app: APPS[t.app] || t.app || "",
    ratio: t.ratio || "",
    duration: t.duration_s || null,
    slots: Array.isArray(t.slots) ? t.slots.length : t.slots || null,
    cover: `${root}/cover.webp`,
    preview: t.preview ? `${root}/preview.mp4${t.preview_v ? `?v=${encodeURIComponent(t.preview_v)}` : ""}` : null,
    page: `${BASE}/t/${encodeURIComponent(id)}`,
  };
}

export async function search(q: string, app: string, offset: number): Promise<Catalog> {
  const params = new URLSearchParams({ kind: "all", offset: String(offset), limit: "20", _tv: "2" });
  if (q) params.set("q", q);
  if (app) params.set("app", app);
  const data = await api(`/api/templates?${params}`);
  return { next: data.next ?? null, items: (data.items || []).map(format) };
}

export async function detail(id: string): Promise<Detail> {
  const [t, job] = await Promise.all([api(`/api/t/${id}`), api(`/api/t/${id}/job`).catch(() => null)]);
  const name = (v: any): string => (typeof v === "string" ? v : v?.title || v?.name || "");
  return {
    ...format(t),
    author: name(t.author) || t.tiktokUsername || "",
    songs: (t.songs || []).map(name).filter(Boolean),
    related: (t.related || []).map(format).slice(0, 8),
    sizes: (job?.slots || []).filter((s: any) => s.width && s.height).map((s: any) => `${s.type === "video" ? "Video" : "Foto"} ${s.width}x${s.height}`),
    texts: (job?.texts || []).map((x: any) => String(x.text || "")).filter(Boolean),
  };
}

export async function resolveLink(url: string): Promise<Preset[]> {
  if (!/^https?:\/\//i.test(url)) fail("INVALID_INPUT", "Masukkan link video TikTok atau YouTube");
  const data = await api("/api/resolve-link", { url, key: crypto.randomUUID().replaceAll("-", "") });
  return (data.presets || [])
    .filter((p: any) => /^https?:\/\//i.test(p.link || ""))
    .map((p: any, i: number) => ({
      id: `${p.id ?? "preset"}-${i}`,
      title: p.title || "Preset",
      app: APPS[p.app] || p.app || "",
      link: p.link,
      found: p.label || p.found_in || "",
    }));
}
