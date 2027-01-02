/* SOUVENIR KENANGAN: membangun katalog, kategori, produk unggulan, dan portofolio dari file di folder data/.
   Isi datanya lewat panel admin (/admin) atau langsung edit data/*.json. Lihat PANDUAN.md.
   Kalau file data tidak bisa dibaca, isi HTML bawaan di halaman tetap dipakai. */
(function(){
  "use strict";
  var me = document.currentScript, src = me.getAttribute("src"), root = src.replace("assets/data.js", "");
  var WA = "https://wa.me/6288239885773?text=";
  function esc(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function norm(s){ return String(s || "").replace(/\s+/g, " ").trim(); }
  function slug(s){ return norm(s).toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function path(p){ return root + String(p || "").replace(/^\/+/, ""); }
  function gambar(o, sizes, extra){
    if (!o.foto) return "";
    var a = ' src="' + esc(path(o.foto)) + '"';
    if (o.foto_kecil) a += ' srcset="' + esc(path(o.foto_kecil)) + ' 480w, ' + esc(path(o.foto)) + ' 720w" sizes="' + sizes + '"';
    if (o.lebar && o.tinggi) a += ' width="' + (+o.lebar) + '" height="' + (+o.tinggi) + '"';
    return "<img" + a + ' alt="' + esc(o.alt != null ? o.alt : o.nama) + '" loading="lazy"' + (o.posisi ? ' style="object-position:' + esc(o.posisi) + '"' : "") + (extra || "") + ">";
  }
  var JENIS = [{ slug: "personal", nama: "Personal Event" }, { slug: "corporate", nama: "General Corporate" }, { slug: "government", nama: "Government Event" }, { slug: "sekolah", nama: "School/Campus Event" }, { slug: "other", nama: "Other" }];
  var extra = {};   // terjemahan Inggris dari data, dipakai i18n.js
  function terj(id, en){ id = norm(id); en = norm(en); if (id && en) extra[id] = en; }

  function ambil(n){ return fetch(root + "data/" + n + ".json", { cache: "no-cache" }).then(function(r){ if (!r.ok) throw new Error(n); return r.json(); }); }

  function kategoriGabungan(kat, prod){
    var daftar = [], peta = {};
    (kat || []).forEach(function(k){ if (!k || !norm(k.nama)) return; var c = { nama: norm(k.nama), slug: k.slug || slug(k.nama), data: k }; daftar.push(c); peta[c.nama.toLowerCase()] = c; });
    prod.forEach(function(p){
      var n = norm(p.kategori); if (!n || peta[n.toLowerCase()]) return;
      var c = { nama: n, slug: slug(n), data: { nama: n } }; daftar.push(c); peta[n.toLowerCase()] = c;
    });
    return { daftar: daftar, cari: function(n){ return peta[norm(n).toLowerCase()]; } };
  }

  function kartu(p, k, awalan){
    var nm = p.nama, href = root + "katalog/#" + esc(p.id);
    var pesan = WA + encodeURIComponent("Halo Souvenir Kenangan, saya tertarik dengan " + nm + ". Boleh minta info harga dan minimal pemesanannya?");
    var spek = (p.spesifikasi || []).filter(function(s){ return s && norm(s.nilai); });
    spek.forEach(function(s){ terj(s.label, s.label_en); terj(s.nilai, s.nilai_en); });
    terj(nm, p.nama_en); terj(p.ket, p.ket_en); if (p.custom) terj("Bisa custom: " + p.custom, "Custom options: " + norm(p.custom_en));
    return '<article class="produk" id="' + esc(p.id) + '" data-kategori="' + esc(k.slug) + '" data-nama-kategori="' + esc(k.nama) + '" data-cari="' + esc(p.cari) + '"' + ">" +
      '<a class="foto" href="' + href + '" data-detail tabindex="-1" aria-hidden="true">' + gambar({ foto: p.foto, foto_kecil: p.foto_kecil, lebar: p.lebar, tinggi: p.tinggi, posisi: p.posisi, nama: nm }, "(max-width:820px) 50vw, 340px") + "</a>" +
      "<h3>" + esc(nm) + "</h3>" +
      (norm(p.ket) ? '<p class="ket">' + esc(p.ket) + "</p>" : "") +
      (norm(p.custom) ? '<p class="custom">Bisa custom: ' + esc(p.custom) + "</p>" : "") +
      (spek.length ? '<ul class="spek" hidden>' + spek.map(function(s){ return "<li><b>" + esc(s.label) + "</b><span>" + esc(s.nilai) + "</span></li>"; }).join("") + "</ul>" : "") +
      '<div class="aksi"><a class="btn garis kecil" href="' + href + '" data-detail aria-label="Detail ' + esc(nm) + '">Detail produk</a>' +
      '<a class="btn kecil" data-harga href="' + pesan + '" target="_blank" rel="noopener" aria-label="Tanya harga ' + esc(nm) + ' via WhatsApp">Tanya harga</a></div></article>';
  }

  function jalankan(prod, kat, karya){
    var g = kategoriGabungan(kat, prod || []);
    g.daftar.forEach(function(c){ terj(c.nama, c.data.nama_en); });
    var tampil = (prod || []).filter(function(p){ if (!p || !norm(p.nama)) return false; if (!norm(p.id)) p.id = slug(p.nama); return true; });

    var daftar = document.querySelector("#daftar");
    if (daftar && prod) {
      daftar.innerHTML = tampil.map(function(p){ var k = g.cari(p.kategori) || { nama: p.kategori || "", slug: slug(p.kategori) }; return kartu(p, k); }).join("");
      var saring = document.querySelector(".saring");
      if (saring) saring.innerHTML = '<button type="button" data-saring="semua" aria-pressed="true">Semua</button>' +
        g.daftar.map(function(c){ return '<button type="button" data-saring="' + esc(c.slug) + '" aria-pressed="false">' + esc(c.nama) + "</button>"; }).join("");
      var jml = document.querySelector(".jumlah"); if (jml) jml.textContent = tampil.length ? tampil.length + " produk" : "";
      var ksg = document.querySelector(".kosong"); if (ksg && !tampil.length) ksg.hidden = false;
    }

    var rel = document.querySelector(".rel");
    if (rel && prod) {
      var unggul = tampil.filter(function(p){ return +p.urutan_beranda > 0; }).sort(function(a, b){ return a.urutan_beranda - b.urutan_beranda; });
      rel.innerHTML = unggul.map(function(p){ var k = g.cari(p.kategori) || { nama: p.kategori || "", slug: slug(p.kategori) }; return kartu(p, k); }).join("");
      if (!unggul.length) { var sek = rel.closest("section"); if (sek) sek.hidden = true; }
    }

    var ul = document.querySelector(".kategori ul");
    if (ul && kat) {
      var pertama = {};
      tampil.forEach(function(p){ var c = g.cari(p.kategori); if (c && !pertama[c.slug] && p.foto) pertama[c.slug] = p; });
      var item = g.daftar.map(function(c){
        var d = c.data, foto = d.foto ? d : (pertama[c.slug] ? pertama[c.slug] : null);
        return { c: c, foto: foto };
      });
      if (item.length) ul.innerHTML = item.map(function(x, i){
        return '<li' + (i === 0 ? ' class="aktif"' : "") + '><a href="' + (x.foto ? root + "katalog/#" + esc(x.c.slug) : WA + encodeURIComponent("Halo Souvenir Kenangan, saya mau lihat pilihan " + x.c.nama + ".") + '" target="_blank" rel="noopener') + '"><h3>' + esc(x.c.nama) + '</h3><div class="isi"><div><span class="btn kecil">Lihat produk</span></div></div>' +
          (x.foto ? '<div class="kat-foto">' + gambar({ foto: x.foto.foto, foto_kecil: x.foto.foto_kecil, lebar: x.foto.lebar, tinggi: x.foto.tinggi, posisi: x.foto.posisi, nama: x.c.nama }, "(max-width:820px) 76vw, 580px") + "</div>"
            : '<div class="kat-foto tanpa-foto"><img src="' + root + 'logo/logo-mark.webp" alt="" width="120" height="111" loading="lazy"><span>Foto contoh dikirim<br>lewat WhatsApp</span></div>') + "</a></li>";
      }).join("");
    }

    var galeri = document.querySelector(".galeri");
    if (galeri && karya) {
      var beranda = document.body.classList.contains("beranda");
      var daftarKarya = karya.filter(function(o){ return o && o.foto; });
      if (beranda) daftarKarya = daftarKarya.filter(function(o){ return +o.urutan_beranda > 0; }).sort(function(a, b){ return a.urutan_beranda - b.urutan_beranda; });
      galeri.innerHTML = daftarKarya.map(function(o){
        terj(o.nama, o.nama_en);
        return '<button type="button" class="karya" data-kategori="' + esc(o.kategori || "other") + '" data-penuh="' + esc(path(o.foto)) + '"><span class="foto">' +
          gambar({ foto: o.foto, foto_kecil: o.foto_kecil, lebar: o.lebar, tinggi: o.tinggi, nama: o.nama }, "(max-width:820px) 46vw, 320px") + '</span><span class="nama">' + esc(o.nama) + "</span></button>";
      }).join("");
      var pakai = {}; daftarKarya.forEach(function(o){ pakai[o.kategori || "other"] = true; });
      var sg = document.querySelector(".saring");
      if (sg) sg.innerHTML = '<button type="button" data-saring="semua" aria-pressed="true">Semua</button>' +
        JENIS.filter(function(x){ return pakai[x.slug]; }).map(function(x){ return '<button type="button" data-saring="' + x.slug + '" aria-pressed="false">' + x.nama + "</button>"; }).join("");
    }
  }

  function muat(file, lanjut){
    var s = document.createElement("script"); s.src = root + "assets/" + file; s.onload = lanjut; s.onerror = lanjut; document.body.appendChild(s);
  }
  function selesai(){
    window.SK_EXTRA = extra;
    muat("i18n.js", function(){ muat("site.js"); });
  }
  var perlu = [];
  var p = document.querySelector("#daftar, .rel, .kategori ul") ? ambil("produk").then(function(d){ return d.produk || []; }) : Promise.resolve(null);
  var k = document.querySelector(".kategori ul, #daftar") ? ambil("kategori").then(function(d){ return d.kategori || []; }) : Promise.resolve(null);
  var o = document.querySelector(".galeri") ? ambil("portofolio").then(function(d){ return d.karya || []; }) : Promise.resolve(null);
  Promise.all([p.catch(function(){ return undefined; }), k.catch(function(){ return undefined; }), o.catch(function(){ return undefined; })]).then(function(r){
    try {
      // data yang gagal dibaca: halaman memakai isi HTML bawaan
      if (r[0] !== undefined || r[2] !== undefined) jalankan(r[0] === undefined ? null : r[0], r[1] === undefined ? null : r[1], r[2] === undefined ? null : r[2]);
    } catch (e) { if (window.console) console.error("data.js:", e); }
    selesai();
  });
})();
