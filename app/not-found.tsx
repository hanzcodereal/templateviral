import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap dev">
      <img src="/logo-mark.svg" alt="" width="120" height="120" />
      <h1>404, slot ini kosong</h1>
      <p>Halaman yang kamu buka tidak ada. Periksa alamatnya atau kembali ke daftar template.</p>
      <Link className="btn" href="/">Kembali ke beranda</Link>
    </section>
  );
}
