# Template Viral

Web untuk mencari dan menonton pratinjau template CapCut dan Alight Motion dari [TemplateViral](https://templateviral.web.id).

## Kegunaan dan tujuan
Membantu pembuat konten menemukan template dengan cepat di satu tempat.

## Fitur
- Pencarian, filter aplikasi, muat lebih banyak
- Detail: pratinjau, slot, durasi, rasio, pembuat, lagu, template mirip
- Pakai template di TemplateViral, unduh pratinjau, salin tautan
- Cari link preset dari link video TikTok atau YouTube
- Halaman developer dan 404

Render video dari foto memakai endpoint cloud render TemplateViral. Server dapat menolaknya untuk pengguna tanpa akun Pro.

## Teknologi
Next.js (App Router), React, TypeScript, CSS biasa dengan gaya Material You.

## Struktur
| Lokasi | Isi |
|---|---|
| `app/page.tsx` | Beranda, penjelasan, FAQ |
| `app/developer/page.tsx` | Halaman developer |
| `app/not-found.tsx` | Halaman 404 |
| `app/layout.tsx`, `app/globals.css` | Kerangka dan tema |
| `app/api/templates/route.ts` | Pencarian dan detail |
| `app/api/resolve/route.ts` | Cari preset dari link video |
| `app/api/render/route.ts` | Upload foto, buat job, cek status |
| `app/api/download/route.ts` | Unduh video pratinjau |
| `components/` | Katalog, detail, ikon |
| `lib/protocol.ts` | Enkripsi API TemplateViral (HPKE, AES-256-GCM) |
| `lib/templateviral.ts` | Daftar, detail, preset |
| `lib/types.ts` | Tipe data |

## Warna (Cream Mocha)
| Peran | Hex |
|---|---|
| Latar | `#F6EFE6` |
| Permukaan | `#E9DCCB` |
| Teks | `#2B1D14` |
| Aksen | `#A8643A` |
| Redup | `#8C7B6B` (garis dan tombol nonaktif) |

Dua turunan dipakai agar teks kecil tetap terbaca: `#8A4F2B` (tautan, hover) dan `#645447` (keterangan).

## Logo dan font
Logo berupa dua bingkai video 9:16 bertumpuk dengan tombol putar: template di belakang, videomu di depan.
- `public/logo.svg`: logo lengkap
- `public/logo-mark.svg`, `app/icon.svg`: simbol dan favicon
- `public/logo-mono.svg`: versi satu warna

Font judul: Caprasimo. Font isi: Figtree.

## Menjalankan
Butuh Node.js 20 atau lebih baru.
```bash
npm install
npm run dev
```

## Deploy ke Vercel
1. Unggah seluruh isi proyek ke repository GitHub.
2. Di vercel.com pilih Add New, Project, lalu pilih repository.
3. Framework terdeteksi Next.js. Tidak perlu environment variable.
4. Tekan Deploy.

## Batasan
- Bergantung pada API TemplateViral yang tidak resmi.
- Cloud render bisa ditolak server. Alternatifnya, isi template langsung di templateviral.web.id.

## Developer
Hanz Dev Official
- Telegram: https://t.me/hanzdevoffc
- Email: hanzzcodee@gmail.com
- Dukung: https://saweria.co/hanzreally
