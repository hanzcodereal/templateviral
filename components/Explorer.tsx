"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { Catalog, Template } from "@/lib/types";
import Detail from "./Detail";
import { Search } from "./Icons";

const APPS = [["", "Semua"], ["capcut", "CapCut"], ["alight-motion", "Alight Motion"]];

export default function Explorer() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [app, setApp] = useState("");
  const [items, setItems] = useState<Template[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<Template | null>(null);
  const latest = useRef(0);

  const load = useCallback(
    async (offset: number) => {
      const ticket = ++latest.current;
      setBusy(true);
      setError("");
      try {
        const res = await fetch(`/api/templates?${new URLSearchParams({ q: query, app, offset: String(offset) })}`);
        const data: Catalog & { error?: string } = await res.json();
        if (!res.ok) throw new Error(data.error);
        if (ticket !== latest.current) return;
        setItems((old) => (offset ? [...old, ...data.items] : data.items));
        setNext(data.next);
      } catch (e) {
        if (ticket === latest.current) setError((e as Error).message || "Koneksi terputus");
      } finally {
        if (ticket === latest.current) setBusy(false);
      }
    },
    [query, app],
  );

  useEffect(() => {
    setItems([]);
    setNext(null);
    load(0);
  }, [load]);

  function submit(e: FormEvent) {
    e.preventDefault();
    setQuery(text.trim());
  }

  return (
    <section id="template" className="wrap">
      <h2>Pilih template</h2>
      <form onSubmit={submit} className="search">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Cari, misalnya jedag jedug" aria-label="Cari template" />
        <button className="btn" type="submit"><Search /> Cari</button>
      </form>
      <div className="chips">
        {APPS.map(([value, label]) => (
          <button key={value} className="chip" aria-pressed={app === value} onClick={() => setApp(value)}>{label}</button>
        ))}
      </div>

      {error && (
        <p className="note" role="alert">
          {error}. <button className="chip" onClick={() => load(0)}>Coba lagi</button>
        </p>
      )}
      {!busy && !error && !items.length && <p className="note">Tidak ada template yang cocok. Coba kata yang lebih pendek.</p>}

      <ul className="grid">
        {items.map((t) => (
          <li key={t.id}>
            <button className="card" onClick={() => setPicked(t)}>
              <span className="thumb">
                <img src={t.cover} alt="" loading="lazy" />
                {t.duration && <b>{Math.round(t.duration)} dtk</b>}
              </span>
              <strong>{t.title}</strong>
              <span>{[t.app, t.slots ? `${t.slots} foto` : ""].filter(Boolean).join(", ")}</span>
            </button>
          </li>
        ))}
      </ul>

      {busy && (
        <div className="grid" role="status" aria-label="Memuat template">
          {[0, 1, 2, 3].map((i) => <span key={i} className="ghost" />)}
        </div>
      )}
      {!busy && next !== null && <button className="btn tonal more" onClick={() => load(next)}>Muat lebih banyak</button>}
      {picked && <Detail template={picked} onPick={setPicked} onClose={() => setPicked(null)} />}
    </section>
  );
}
