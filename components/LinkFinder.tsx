"use client";

import { FormEvent, useState } from "react";
import type { Preset } from "@/lib/types";

export default function LinkFinder() {
  const [url, setUrl] = useState("");
  const [presets, setPresets] = useState<Preset[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setPresets([]);
    setNote("Memeriksa caption dan komentar…");
    try {
      const res = await fetch("/api/resolve", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPresets(data.presets);
      setNote(data.presets.length ? "" : "Tidak ada link preset di video itu.");
    } catch (err) {
      setNote((err as Error).message || "Koneksi terputus. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="preset" className="wrap">
      <h2>Cari preset dari link video</h2>
      <p className="note">Tempel link TikTok atau YouTube untuk mengambil link preset yang dibagikan pembuatnya.</p>
      <form onSubmit={submit} className="search">
        <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.tiktok.com/…" aria-label="Link video" />
        <button className="btn" disabled={busy}>{busy ? "Mencari…" : "Cari"}</button>
      </form>
      <p role="status">{note}</p>
      <ul className="presets">
        {presets.map((p) => (
          <li key={p.id}>
            <div>
              <strong>{p.title}</strong>
              <span>{[p.app, p.found].filter(Boolean).join(", ")}</span>
            </div>
            <a className="btn tonal" href={p.link} target="_blank" rel="noreferrer">Buka</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
