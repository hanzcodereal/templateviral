"use client";

import { useEffect, useRef, useState } from "react";

async function api(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Permintaan gagal (HTTP ${res.status})`);
  return data;
}

async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 2048 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("Foto tidak bisa dibaca"))), "image/jpeg", 0.9));
}

export default function Render({ id, slots }: { id: string; slots: number | null }) {
  const alive = useRef(true);
  const [files, setFiles] = useState<File[]>([]);
  const [res, setRes] = useState(720);
  const [status, setStatus] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  async function start() {
    setBusy(true);
    setResult("");
    try {
      const photos: { sha: string }[] = [];
      for (const [i, file] of files.entries()) {
        setStatus(`Mengunggah foto ${i + 1} dari ${files.length}…`);
        const form = new FormData();
        form.append("photo", await shrink(file), "foto.jpg");
        photos.push(await api("/api/render", { method: "POST", body: form }));
      }
      setStatus("Membuat video…");
      const { job } = await api("/api/render", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ templateId: id, res, photos }),
      });
      const deadline = Date.now() + 5 * 60_000;
      while (alive.current && Date.now() < deadline) {
        const st = await api(`/api/render?job=${job}`);
        if (st.state === "failed") throw new Error(st.error || "Render gagal");
        if (st.state === "done") {
          setResult(st.url);
          setStatus("Video sudah jadi.");
          return;
        }
        await new Promise((r) => setTimeout(r, 2500));
      }
      if (alive.current) throw new Error("Render terlalu lama. Coba resolusi yang lebih kecil");
    } catch (e) {
      setStatus((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h4>Buat video dengan fotomu</h4>
      <label>
        {slots ? `Pilih foto (${slots} slot)` : "Pilih foto"}
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, slots || 30))} />
      </label>
      {!!slots && files.length > 0 && files.length < slots && <p>Foto akan diulang untuk mengisi slot yang kosong.</p>}
      <label>
        Resolusi
        <select value={res} disabled={busy} onChange={(e) => setRes(Number(e.target.value))}>
          <option value={480}>480p</option>
          <option value={720}>720p</option>
          <option value={1080}>1080p</option>
        </select>
      </label>
      <button className="btn" onClick={start} disabled={busy || !files.length}>{busy ? "Diproses…" : "Buat video"}</button>
      <p role="status">{status}</p>
      {result && <a className="btn" href={result} target="_blank" rel="noreferrer">Unduh video</a>}
    </>
  );
}
