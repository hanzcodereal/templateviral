import type { Metadata } from "next";
import { Coffee, Mail, Send } from "@/components/Icons";

export const metadata: Metadata = { title: "Developer | Template Viral" };

export default function Developer() {
  return (
    <section className="wrap dev">
      <img className="avatar" src="/images/developer.jpg" alt="Foto profil Hanz Dev Official" width="160" height="160" />
      <h1>Hanz Dev Official</h1>
      <p>Pembuat Template Viral. Ada bug atau ide fitur? Kirim pesan lewat Telegram atau email.</p>
      <div className="row">
        <a className="btn" href="https://t.me/hanzdevoffc" target="_blank" rel="noreferrer"><Send /> Telegram</a>
        <a className="btn tonal" href="mailto:hanzzcodee@gmail.com"><Mail /> Email</a>
      </div>
      <div className="support">
        <h2>Traktir kopi</h2>
        <p>Pindai QR ini atau buka halaman Saweria.</p>
        <img src="/images/qr-saweria.png" alt="QR dukungan Saweria" width="260" height="259" />
        <a className="btn" href="https://saweria.co/hanzreally" target="_blank" rel="noreferrer"><Coffee /> Dukung di Saweria</a>
      </div>
    </section>
  );
}
