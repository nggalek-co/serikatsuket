# Perbaikan halaman detail dan portofolio

EmDash hanya menghasilkan tautan public/preview; Astro harus mempunyai route untuk merender entri. Route detail mencakup Praktik, Giat, Mulok, Risalah, Lapak, Karya dan Dokumentasi Giat. Semua tautan publik memakai slug. URL preview bertanda tangan yang memakai ID juga diterima, termasuk alias `/dokumentasi_giat/{id}`. Portofolio ditampilkan dari hubungan satu bidang/program ke banyak entri, bukan dari artikel yang disalin. URL detail anak stabil (`/karya/{slug}`, `/dokumentasi-giat/{slug}`); breadcrumb menghubungkan induknya. Nama bidang/program dapat berubah tanpa merusak URL detail anak.

## Deploy ke situs yang sudah memiliki konten

1. Backup D1 dan R2 dengan prosedur README, catat bookmark Time Travel. Uji pada instance lokal/preview yang memakai database dan bucket terpisah.
2. Buat API token EmDash sementara di Admin → Settings → API Tokens (admin schema/content read/manage/create/publish). Jangan commit token. Dry-run dari checkout:
   ```sh
   read -rs EMDASH_TOKEN; export EMDASH_TOKEN
   node scripts/migrate-portfolios.mjs https://serikatsuket.nggalek.co
   ```
3. Periksa output; `KEEP` berarti objek yang ada tidak ditimpa, `PLAN` berarti objek baru. Bila ada konflik, hentikan dan cek di panel Content Types. Jalankan dengan `--apply` hanya setelah backup dan pemeriksaan:
   ```sh
   node scripts/migrate-portfolios.mjs https://serikatsuket.nggalek.co --apply
   unset EMDASH_TOKEN
   ```
   Script memakai API schema dan hanya menambah dua collection, field, linked reference dari kedua sisi, titleField yang belum ada, serta Pertunjukan apabila slug itu belum ada. Tidak menghapus/mengubah data konten atau media yang ada. Jika proses berhenti sebelum publish Pertunjukan, entri yang sudah terbentuk dipertahankan sebagai draft untuk diperiksa editor; tidak dipublish ulang otomatis. Cabut token setelah selesai.
4. Deploy code dari PR setelah migrasi. Seed hanya untuk situs baru; **jangan reset D1, R2, reseed dengan update, atau menjalankan migrasi database internal EmDash secara manual**. Detail publik menggunakan cache HTML dengan tag koleksi induk dan anak; editor/draft dan 404 tetap tidak dicache. Karena cache Preview terpisah dari production, Preview menggunakan TTL pendek (120 detik + 60 detik SWR). Pastikan index cache invalidation setelah publish; jika masih basi gunakan prosedur purge terdokumentasi yang sudah ada, hanya dalam maintenance yang disetujui.
5. Uji HTTP 200 untuk daftar, detail dan kartu beranda; draft tidak bisa dibuka tanpa preview, 404 untuk slug tidak ada. Di admin buat karya uji di Rupa dan dokumentasi uji di Simak Belukar, simpan draft, preview, publish, buka Live View, refresh langsung, cek tampil hanya pada induk yang benar dan breadcrumb mengarah kembali. Uji pindah induk, unpublish, galeri, PDF Risalah, tautan Lapak dan tampilan mobile. Hapus hanya entri uji yang dibuat khusus.

## Panduan editor
- Praktik dan Giat tetap kategori/program yang sudah ada. Tambahkan **Karya** atau **Dokumentasi Giat** dari sidebar; pilih satu Bidang Praktik / Program Giat. Isi judul, tanggal/tahun, deskripsi, sampul, konten dan galeri. Atur Urutan sebelum publish. Dari induk, field Portofolio juga menampilkan daftar entri terkait. Konten tak dipublikasikan tetap tidak tampil ke pengunjung.
- Pada **Praktik → Pertunjukan**, isi deskripsi yang sesuai bila perlu; tidak ada karya fiktif yang dibuat.

## Validasi pengembangan
- `pnpm exec emdash seed seed/seed.json --validate`
- `node scripts/test-portfolio-migration.mjs` menguji validator REST dan handler EmDash 1.8.0 yang sesungguhnya lewat transport simulasi: migrasi dry-run, add-only, pengulangan tanpa writes, isi lama tetap sama, kedua relasi portofolio dan Pertunjukan. Database in-memory, tidak terhubung ke Cloudflare.
- Jalankan `pnpm check` setelah `emdash-env.d.ts` dibuat oleh dev server. Jika server lokal tidak dapat jalan, versi EmDash saat ini memiliki generator tipe offline: `node --input-type=module -e 'import {generateProjectEnvTypes} from "./node_modules/emdash/dist/schema/project-env-types.mjs"; import {writeFile} from "node:fs/promises"; await writeFile("emdash-env.d.ts",await generateProjectEnvTypes(process.cwd()));'` (file generated tetap diabaikan Git).
- `pnpm build`, lalu uji browser sesuai langkah 5 di preview terisolasi. Fixture migrasi bukan pengujian runtime D1 atau autentikasi Live View.


## Cache navigasi
Workers Cache diaktifkan eksplisit untuk build Preview (cache antar versi tidak dibagi). Detail publik memakai route rules dan cache hints dari entry/references/layout. Publish di production membatalkan tag collection dan entry; cache Preview tidak ikut terpurge dari production, jadi hanya berumur pendek. Uji anonymous navigation berulang pada URL preview; editor/preview token tidak boleh dilayani dari cache publik. Jangan gunakan publish/unpublish untuk menguji invalidasi di Preview shared-production.
