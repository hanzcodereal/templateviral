"use client";

import { useEffect, useRef, useState } from "react";
import type { Detail as Info, Template } from "@/lib/types";
import Render from "./Render";

export default function Detail({ template, onPick, onClose }: { template: Template; onPick: (t: Template) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<Info | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    let active = true;
    setInfo(null);
    setNote("");
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
    fetch(`/api/templates?id=${encodeURIComponent(template.id)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        if (active) setInfo(data);
      })
      .catch(() => active && setNote("Info tambahan belum bisa dimuat."));
    return () => {
      active = false;
    };
  }, [template.id]);

  const t = info || template;

  async function copy() {
    try {
      await navigator.clipboard.writeText(t.page);
      setNote("Tautan disalin.");
    } catch {
      setNote(t.page);
    }
  }

  return (
    <dialog ref={dialog} onClose={onClose} aria-label={t.title}>
      <div className="sheet">
        <div className="sheethead">
          <h3>{t.title}</h3>
          <button className="chip" onClick={() => dialog.current?.close()}>Tutup</button>
        </div>
        {t.preview ? (
          <video key={t.preview} src={t.preview} poster={t.cover} controls autoPlay muted loop playsInline />
        ) : (
          <img src={t.cover} alt="" />
        )}
        <dl>
          {t.app && <div><dt>Aplikasi</dt><dd>{t.app}</dd></div>}
          {t.slots && <div><dt>Slot foto</dt><dd>{t.slots}</dd></div>}
          {t.duration && <div><dt>Durasi</dt><dd>{Math.round(t.duration)} detik</dd></div>}
          {t.ratio && <div><dt>Rasio</dt><dd>{t.ratio}</dd></div>}
          {info?.author && <div><dt>Pembuat</dt><dd>{info.author}</dd></div>}
        </dl>
        {!!info?.songs.length && <p>Lagu: {info.songs.join(", ")}</p>}
        {!!info?.sizes.length && <p>Ukuran slot: {Array.from(new Set(info.sizes)).join(", ")}</p>}
        {!!info?.texts.length && <p>Teks di template: {info.texts.join(", ")}</p>}
        <Render key={t.id} id={t.id} slots={t.slots} />
        <a className="btn tonal" href={t.page} target="_blank" rel="noreferrer">Buka di TemplateViral</a>
        <div className="row">
          {t.preview && <a className="btn tonal" href={`/api/download?id=${t.id}`}>Unduh pratinjau</a>}
          <button className="btn tonal" onClick={copy}>Salin tautan</button>
        </div>
        <p role="status">{note}</p>
        {!!info?.related.length && (
          <>
            <h4>Mirip dengan ini</h4>
            <div className="related">
              {info.related.map((r) => (
                <button key={r.id} onClick={() => onPick(r)} aria-label={r.title}>
                  <img src={r.cover} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
