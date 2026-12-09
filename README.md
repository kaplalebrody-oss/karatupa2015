# KARATUPA 2015 — Website dan sistem sensus

## Isi paket
- `index.html` — website publik, formulir sensus, dan panel login pengurus.
- `style.css` — desain responsif untuk HP dan komputer.
- `app.js` — koneksi database, kirim sensus, dashboard, persetujuan, hapus, ekspor CSV.
- `config.js` — tempat mengisi URL project dan anon/public key Supabase.
- `supabase/setup.sql` — tabel, kebijakan keamanan (RLS), dan bucket foto privat.

## Cara menyiapkan database gratis
1. Buat project di https://supabase.com (paket gratis; tunduk pada batas dan kebijakan layanan).
2. Buka SQL Editor di project Supabase.
3. Salin seluruh isi `supabase/setup.sql`, lalu jalankan.
4. Buka Project Settings > API. Salin Project URL dan anon/public key.
5. Isi dua nilai itu di `config.js`. Jangan pernah memasukkan `service_role` key ke website.
6. Di Authentication > Users, buat user email/password untuk setiap pengurus yang diberi akses.
7. Salin UUID user pengurus, lalu jalankan query contoh di bagian paling bawah `setup.sql` dengan UUID tersebut.
8. Uji formulir dari jendela browser biasa (tanpa login), lalu uji dashboard dengan akun pengurus.

## Cara mempublikasikan gratis
- Unggah seluruh isi folder ini ke repository GitHub, lalu aktifkan GitHub Pages; atau
- Seret folder/file website ke Netlify Drop / deploy melalui akun Netlify.
- Pastikan `config.js` berisi konfigurasi project yang benar sebelum deploy.

## Keamanan dan privasi — wajib diperhatikan
- Form publik tidak memerlukan login. Pengurus harus login.
- Kebijakan database mengizinkan publik hanya menambah data baru dengan status `pending`; publik tidak dapat membaca data anggota.
- Hanya user yang tercantum di `admin_users` yang dapat membaca/mengelola data sensus dan foto.
- Foto disimpan pada bucket privat. Jangan ubah bucket menjadi public.
- URL dan anon/public key boleh ada di frontend; `service_role` key adalah rahasia dan tidak boleh dibagikan.
- Karena form terbuka untuk publik, sebelum peluncuran luas sebaiknya tambahkan CAPTCHA/anti-spam, batas ukuran file, prosedur verifikasi anggota, pemberitahuan privasi, kontak pengelola data, masa retensi, dan mekanisme koreksi/penghapusan.
- Pastikan anggota mengetahui tujuan pengumpulan data dan menyetujui pemrosesannya. Batasi akses admin hanya untuk pengurus tepercaya dan aktifkan autentikasi kuat.
- Ekspor CSV berisi data pribadi. Simpan dengan aman dan jangan kirim ke grup umum.

## Catatan
Ini adalah starter project. Website belum dapat menerima data online sampai project Supabase dibuat, SQL dijalankan, dan `config.js` diisi. Foto tidak ditampilkan ke publik. Pengurus dapat melihat data sensus, menyetujui data, menghapus data, dan mengekspor CSV.
