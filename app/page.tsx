import Explorer from "@/components/Explorer";
import LinkFinder from "@/components/LinkFinder";

const FAQ = [
  ["Apakah perlu akun?", "Tidak. Mencari dan menonton pratinjau bisa langsung."],
  ["Bisa memasukkan foto di web ini?", "Bisa dicoba. Render dikerjakan server TemplateViral dan bisa ditolak kalau mereka membatasinya untuk akun Pro. Kalau begitu, buka templatenya di TemplateViral."],
  ["Fotoku dikirim ke mana?", "Foto diperkecil di perangkatmu lalu diunggah ke TemplateViral untuk dirender. Jangan unggah foto pribadi yang sensitif."],
  ["Siapa pemilik templatenya?", "Template dan lagu milik pembuat masing-masing. Web ini tidak berafiliasi dengan templateviral.web.id, CapCut, atau Alight Motion."],
];

export default function Home() {
  return (
    <>
      <section className="wrap hero">
        <div>
          <h1>Cari template yang lagi rame.</h1>
          <p>Tonton pratinjau template CapCut dan Alight Motion, lalu pakai yang paling cocok.</p>
          <a className="btn" href="#template">Lihat template</a>
        </div>
        <img src="/logo-mark.svg" alt="" className="heromark" />
      </section>

      <Explorer />
      <LinkFinder />

      <section id="tentang" className="wrap about">
        <h2>Apa gunanya Template Viral</h2>
        <p>Mencari template viral satu per satu di media sosial makan waktu. Di sini kamu bisa mencari, menyaring, dan menonton pratinjaunya di satu tempat.</p>

        <h2>Tujuan web ini dibuat</h2>
        <p>Membantu pembuat konten menemukan template untuk TikTok, Reels, dan status dengan cepat, lengkap dengan info slot foto, durasi, dan lagunya.</p>

        <h2>Cara pakai</h2>
        <ol>
          <li>Cari template atau saring berdasarkan aplikasinya.</li>
          <li>Ketuk template untuk menonton pratinjau dan melihat detailnya.</li>
          <li>Pilih fotomu, tekan Buat video, lalu unduh hasilnya.</li>
        </ol>

        <h2>Pertanyaan umum</h2>
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </>
  );
}
