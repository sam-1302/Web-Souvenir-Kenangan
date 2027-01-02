# Panduan website Souvenir Kenangan

## Isi folder
| File | Fungsi |
|---|---|
| `index.html` | Beranda |
| `katalog/index.html` | Katalog produk: pencarian, kategori, detail |
| `portofolio/index.html` | Portfolio lengkap |
| `assets/site.css` | Warna, huruf, dan tata letak semua halaman |
| `assets/site.js` | Menu, pencarian, detail produk, perbesar foto |
| `foto/` | Foto produk (`.jpg`) |
| `foto/kecil/` | Versi ringan foto (`.webp`, lebar 480 px), opsional |
| `sitemap.xml`, `robots.txt` | Untuk Google |

Tampilan ini memakai huruf Plus Jakarta Sans. Ganti warna: ubah kode warna di bagian `:root` paling atas `assets/site.css`.

## Menambah produk ke katalog
1. Unggah foto ke `foto/`, misalnya `foto/dompet.jpg` (lebar sekitar 720 px).
2. Buka `katalog/index.html`, tempel blok ini sebelum `</div>` penutup daftar produk:

```html
<article class="produk" id="dompet-kulit" data-kategori="dompet" data-nama-kategori="Dompet &amp; Card Holder" data-cari="kata kunci tambahan">
  <a class="foto" href="#dompet-kulit" data-detail tabindex="-1" aria-hidden="true"><img src="../foto/dompet.jpg" alt="Dompet custom" width="720" height="960" loading="lazy"></a>
  <h3>Dompet custom</h3>
  <p class="ket">Keterangan singkat produk.</p>
  <p class="custom">Bisa custom: nama dan logo</p>
  <div class="aksi">
    <a class="btn garis kecil" href="#dompet-kulit" data-detail>Detail produk</a>
    <a class="btn kecil" data-harga href="https://wa.me/6288239885773?text=Halo%20Souvenir%20Kenangan%2C%20saya%20tertarik%20dengan%20Dompet%20custom." target="_blank" rel="noopener">Tanya harga</a>
  </div>
</article>
```

`id` harus berbeda untuk setiap produk, huruf kecil, tanpa spasi.
Pilihan `data-kategori`: `mug`, `tumbler`, `payung`, `pouch`, `tote-bag`, `piring-mangkok`, `home-appliance`, `stationery`, `dompet`, `aksesoris`.

## Menambah foto portfolio
Di `portofolio/index.html`, tempel di dalam `<div class="galeri">`:

```html
<button type="button" class="karya" data-kategori="wedding" data-penuh="../foto/namafoto.jpg"><span class="foto"><img src="../foto/namafoto.jpg" alt="" width="720" height="960" loading="lazy"></span><span class="nama">Nama karya</span></button>
```

Pilihan `data-kategori`: `wedding`, `corporate`, `event`, `custom`.

## Mengganti foto lama
Kalau menimpa `foto/uin.jpg`, timpa juga `foto/kecil/uin.webp`. Kalau tidak punya versi kecilnya, hapus bagian `srcset="..."` pada foto itu di HTML.

## Menampilkan testimoni
Di `index.html`, cari `TESTIMONI`. Isi teks dan nama asli, lalu hapus kata `hidden`.

## Mengganti foto roda di bagian atas beranda
Di `index.html`, cari `Roda foto`. Ada 10 foto yang ditulis dua kali supaya lingkarannya penuh. Kalau mengganti satu foto, ganti di kedua tempat dengan nama file yang sama.

## Menambah logo klien
Setiap baris logo ditulis dua kali supaya gerakannya menyambung. Tambahkan `<li>` baru di kedua daftar pada baris yang sama.


## Bahasa Indonesia / English
Teks asli Indonesia ada di HTML. Terjemahan Inggris ada di `assets/i18n.js` (daftar `EN`: kiri teks Indonesia persis seperti di HTML, kanan terjemahannya). Kalau mengubah teks di HTML, ubah juga di daftar itu supaya versi Inggrisnya ikut berubah.

## Foto hero
Foto latar judul: `foto/hero-bg.jpg` (desktop) dan `foto/hero-bg-sm.jpg` (HP). Ganti dengan foto lain dengan nama file sama.


## Panel admin (tambah produk, kategori, portofolio tanpa edit kode)
Semua isi katalog, Produk Unggulan, kategori, dan portofolio sekarang dibaca dari tiga file di folder `data/`
(`produk.json`, `kategori.json`, `portofolio.json`). Kamu bisa mengisinya lewat panel admin gratis Pages CMS:

1. Buka https://app.pagescms.org dan login dengan akun GitHub yang memegang repo website.
2. Pilih repo website, lalu branch utama. Konfigurasi formulir sudah ada di file `.pages.yml` di folder utama.
3. Menu "Produk", "Kategori", dan "Portofolio" muncul. Klik, tambah item, unggah foto, lalu Save.
   Perubahan tersimpan ke GitHub dan website ikut berubah dalam 1-2 menit.

Aturan singkat:
- Foto: JPG, lebar 720-1000 px, di bawah 300 KB (kompres dulu di squoosh.app). Foto besar membuat website lambat.
- Kategori produk ditulis persis sama dengan nama di menu Kategori. Nama baru otomatis menjadi kategori baru.
- Spesifikasi tampil di jendela "Detail produk". Isi hanya yang perlu (ukuran, bahan, minimal order, dll).
- Produk tampil di Produk Unggulan beranda jika kolom "nomor urut" diisi (1, 2, 3 ...).
- Kolom English boleh kosong; kalau kosong, versi English memakai teks Indonesia.
- Kolom bertanda "teknis, biarkan" jangan dihapus untuk produk lama.
- Tanpa panel admin, kamu juga bisa mengedit file `data/*.json` langsung di GitHub.
- Jika file data gagal dibaca, halaman memakai isi HTML bawaan.

## Kategori portfolio
Jenis portfolio: Personal Event, General Corporate, Government Event, School/Campus Event, Other. Tombol saring hanya menampilkan jenis yang punya foto.
Foto di beranda adalah foto portfolio yang kolom "Tampil di beranda (nomor urut)"-nya diisi.
