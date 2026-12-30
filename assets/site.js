/* SOUVENIR KENANGAN: interaksi untuk semua halaman.
   Semua teks dan foto ada di HTML. File ini tidak perlu diubah saat mengganti isi website. */
(function(){
  "use strict";
  var WA = "https://wa.me/6288239885773?text=";
  var satu = function(s, d){ return (d || document).querySelector(s); };
  var semua = function(s, d){ return Array.prototype.slice.call((d || document).querySelectorAll(s)); };
  var tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Buat elemen: el("p", {class:"x"}, "isi") */
  function el(nama, atribut, isi){
    var e = document.createElement(nama);
    Object.keys(atribut || {}).forEach(function(k){ e.setAttribute(k, atribut[k]); });
    if (isi) e.textContent = isi;
    return e;
  }

  /* ---- Navigasi ---- */
  var nav = satu(".nav"), burger = satu(".burger");
  function cekNav(){ nav.classList.toggle("padat", scrollY > 12); }
  addEventListener("scroll", cekNav, { passive: true }); cekNav();
  function menu(buka){
    nav.classList.toggle("buka", buka);
    burger.setAttribute("aria-expanded", buka);
    burger.setAttribute("aria-label", window.SK ? SK.t(buka ? "Tutup menu" : "Buka menu") : (buka ? "Tutup menu" : "Buka menu"));
    document.body.style.overflow = buka ? "hidden" : "";
  }
  burger.addEventListener("click", function(){ menu(!nav.classList.contains("buka")); });
  semua(".menu a").forEach(function(a){ a.addEventListener("click", function(){ menu(false); }); });
  addEventListener("keydown", function(e){ if (e.key === "Escape" && nav.classList.contains("buka")) { menu(false); burger.focus(); } });
  matchMedia("(min-width:1141px)").addEventListener("change", function(){ menu(false); });

  /* ---- Muncul halus saat scroll ---- */
  var tanda = semua("[data-muncul]");
  if (!("IntersectionObserver" in window) || tenang) tanda.forEach(function(e){ e.classList.add("tampak"); });
  else {
    var amati = new IntersectionObserver(function(es){
      es.forEach(function(x){ if (x.isIntersecting) { x.target.classList.add("tampak"); amati.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    tanda.forEach(function(e){ amati.observe(e); });
  }

  /* ---- Roda foto di hero: berputar pelan, bisa digeser ---- */
  var roda = satu(".roda");
  if (roda) (function(){
    var putar = satu(".roda-putar", roda), sudut = 0, dorong = 0, pegang = null, geser = 0, lalu = 0, terlihat = true, singgah = false;
    function gambar(){ putar.style.transform = "rotate(" + sudut + "deg)"; }
    function langkah(t){
      var dt = Math.min(50, t - lalu); lalu = t;
      if (terlihat && pegang === null) {
        sudut += dorong * dt; dorong *= Math.pow(.996, dt);
        if (!tenang && !singgah) sudut -= dt * .0022;
        gambar();
      }
      requestAnimationFrame(langkah);
    }
    requestAnimationFrame(langkah);
    if ("IntersectionObserver" in window) new IntersectionObserver(function(e){ terlihat = e[0].isIntersecting; }).observe(roda);
    roda.addEventListener("mouseenter", function(){ singgah = true; });
    roda.addEventListener("mouseleave", function(){ singgah = false; });
    roda.addEventListener("dragstart", function(e){ e.preventDefault(); });
    roda.addEventListener("pointerdown", function(e){ pegang = e.clientX; geser = 0; dorong = 0; });
    addEventListener("pointermove", function(e){
      if (pegang === null) return;
      var d = (e.clientX - pegang) * 57.3 / (satu("a", roda).offsetWidth * 4.15);
      geser += Math.abs(e.clientX - pegang); pegang = e.clientX; sudut += d; dorong = d / 16; gambar();
    });
    ["pointerup", "pointercancel"].forEach(function(n){ addEventListener(n, function(){ pegang = null; }); });
    roda.addEventListener("click", function(e){ if (geser > 8) e.preventDefault(); });
  })();

  /* ---- Daftar kategori: foto mengikuti nama yang disorot ---- */
  var kat = semua(".kategori li");
  kat.forEach(function(k){
    ["mouseenter", "focusin"].forEach(function(n){
      k.addEventListener(n, function(){ kat.forEach(function(x){ x.classList.toggle("aktif", x === k); }); });
    });
  });

  /* ---- Geser produk unggulan ---- */
  var rel = satu(".rel");
  if (rel) semua(".panah button").forEach(function(b){
    b.addEventListener("click", function(){
      var kartu = satu(".produk", rel);
      rel.scrollBy({ left: +b.dataset.arah * (kartu.offsetWidth + 18), behavior: tenang ? "auto" : "smooth" });
    });
  });

  /* ---- Jendela (dialog) ---- */
  function jendela(id, label){
    var Tr = (window.SK && SK.t) || function(s){ return s; };
    var d = el("dialog", { id: id, "aria-label": Tr(label) });
    var x = el("button", { type: "button", "class": "tutup", "aria-label": Tr("Tutup") }, "\u00d7");
    x.addEventListener("click", function(){ d.close(); });
    d.addEventListener("click", function(e){ if (e.target === d) d.close(); });
    d.appendChild(x); document.body.appendChild(d);
    return d;
  }

  /* ---- Detail produk: isinya dibaca dari kartu produk ---- */
  var kartuProduk = semua(".produk"), detail = null;
  function gantiHash(h){ try { history.replaceState(null, "", h || location.pathname + location.search); } catch (e) {} }
  function bukaDetail(k, pakaiHash){
    if (!detail) {
      detail = jendela("detail", "Detail produk");
      detail.addEventListener("close", function(){ if (detail.dataset.hash) gantiHash(""); });
    }
    var lama = satu(".isi", detail); if (lama) lama.remove();
    detail.dataset.hash = pakaiHash ? "1" : "";
    var T = (window.SK && SK.t) || function(x){ return x; };
    var nama = satu("h3", k).textContent, isi = el("div", { "class": "isi" }), teks = el("div", { "class": "teks" }), dl = el("dl");
    var g = satu("img", k);
    isi.appendChild(el("img", { src: g.getAttribute("src"), alt: g.alt }));
    teks.appendChild(el("h2", {}, nama));
    teks.appendChild(el("p", {}, satu(".ket", k).textContent));
    [[T("Kategori"), T(k.dataset.namaKategori)], [T("Custom"), satu(".custom", k).textContent.replace(/^(Bisa custom|Custom options): /, "")], [T("Harga"), T("Hubungi kami. Harga mengikuti jumlah dan desain pesanan.")]].forEach(function(b){
      var r = el("div"); r.appendChild(el("dt", {}, b[0])); r.appendChild(el("dd", {}, b[1])); dl.appendChild(r);
    });
    teks.appendChild(dl);
    teks.appendChild(el("a", { "class": "btn", target: "_blank", rel: "noopener", href: satu("[data-harga]", k).href }, T("Tanya harga via WhatsApp")));
    isi.appendChild(teks); detail.appendChild(isi); detail.showModal(); detail.scrollTop = 0;
    if (pakaiHash) gantiHash("#" + k.id);
  }
  var diKatalog = !!satu("#daftar");
  kartuProduk.forEach(function(k){
    semua("[data-detail]", k).forEach(function(b){
      b.addEventListener("click", function(e){ e.preventDefault(); bukaDetail(k, diKatalog); });
    });
  });

  /* ---- Tombol saring (dipakai katalog dan portfolio) ---- */
  function pasangSaring(grup, saatPilih){
    var tombol = semua("button", grup);
    function pilih(nilai){
      tombol.forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.saring === nilai); });
      saatPilih(nilai);
    }
    tombol.forEach(function(b){ b.addEventListener("click", function(){ pilih(b.dataset.saring); }); });
    return pilih;
  }

  /* ---- Katalog: cari dan saring ---- */
  if (diKatalog) (function(){
    var kotak = satu("#cari"), kategori = "semua", kosong = satu(".kosong");
    function perbarui(){
      var kata = kotak.value.toLowerCase().trim().split(/\s+/), n = 0;
      kartuProduk.forEach(function(k){
        var isi = (k.textContent + " " + k.dataset.namaKategori + " " + (k.dataset.cari || "")).toLowerCase();
        var cocok = (kategori === "semua" || k.dataset.kategori === kategori) && kata.every(function(w){ return isi.indexOf(w) > -1; });
        k.hidden = !cocok; if (cocok) n++;
      });
      satu(".jumlah").textContent = n ? n + " " + ((window.SK && SK.lang === "en") ? "products" : "produk") : "";
      kosong.hidden = n > 0;
      var topik = kotak.value.trim() || (satu('.saring [aria-pressed="true"]') || {}).textContent;
      satu("a", kosong).href = WA + encodeURIComponent("Halo Souvenir Kenangan, saya mencari " + topik + ". Apakah tersedia?");
    }
    var pilih = pasangSaring(satu(".saring"), function(v){ kategori = v; perbarui(); });
    semua(".saring button").forEach(function(b){ b.addEventListener("click", function(){ gantiHash(b.dataset.saring === "semua" ? "" : "#" + b.dataset.saring); }); });
    kotak.addEventListener("input", perbarui);
    function dariHash(){
      var h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
      var b = semua(".saring button").filter(function(x){ return x.dataset.saring === h; })[0];
      if (b) { kotak.value = ""; pilih(h); b.scrollIntoView({ block: "nearest", inline: "center" }); scrollTo(0, 0); return; }
      var k = kartuProduk.filter(function(x){ return x.id === h; })[0];
      if (k) { pilih("semua"); bukaDetail(k, true); }
    }
    addEventListener("hashchange", dariHash); dariHash();
  })();

  /* ---- Portfolio: saring dan perbesar foto ---- */
  var karya = semua(".karya");
  if (karya.length) (function(){
    var lampu, foto, nama, tampil = [], i = 0;
    pasangSaring(satu(".saring"), function(v){
      karya.forEach(function(k){ k.hidden = !(v === "semua" || k.dataset.kategori === v); });
    });
    function lihat(){
      var k = tampil[i], n = satu(".nama", k).textContent;
      foto.src = k.dataset.penuh; foto.alt = n; nama.textContent = n + " (" + (i + 1) + " " + ((window.SK && SK.lang === "en") ? "of" : "dari") + " " + tampil.length + ")";
    }
    function geser(d){ i = (i + d + tampil.length) % tampil.length; lihat(); }
    function buat(){
      lampu = jendela("lampu", "Foto portfolio");
      var f = el("figure"), c = el("figcaption"), a = el("button", { type: "button", "class": "geser", "aria-label": ((window.SK && SK.t) ? SK.t("Foto sebelumnya") : "Foto sebelumnya") }, "\u2039"), b = el("button", { type: "button", "class": "geser", "aria-label": ((window.SK && SK.t) ? SK.t("Foto berikutnya") : "Foto berikutnya") }, "\u203a");
      foto = el("img", { alt: "" }); nama = el("span", { "aria-live": "polite" });
      a.addEventListener("click", function(){ geser(-1); }); b.addEventListener("click", function(){ geser(1); });
      [a, nama, b].forEach(function(x){ c.appendChild(x); });
      f.appendChild(foto); f.appendChild(c); lampu.appendChild(f);
      lampu.addEventListener("keydown", function(e){ if (e.key === "ArrowLeft") geser(-1); if (e.key === "ArrowRight") geser(1); });
      var x0 = null;
      f.addEventListener("touchstart", function(e){ x0 = e.touches[0].clientX; }, { passive: true });
      f.addEventListener("touchend", function(e){ var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) geser(dx < 0 ? 1 : -1); });
    }
    karya.forEach(function(k){
      k.addEventListener("click", function(){
        if (!lampu) buat();
        tampil = karya.filter(function(x){ return !x.hidden; }); i = tampil.indexOf(k); lihat(); lampu.showModal();
      });
    });
  })();

  /* ---- Salin nomor rekening ---- */
  semua("[data-salin]").forEach(function(b){
    b.addEventListener("click", function(){
      var gagal = function(){ b.textContent = (window.SK ? SK.t("Tekan lama angkanya") : "Tekan lama angkanya"); };
      try { navigator.clipboard.writeText(b.dataset.salin).then(function(){ b.textContent = (window.SK ? SK.t("Tersalin") : "Tersalin"); setTimeout(function(){ b.textContent = (window.SK ? SK.t("Salin") : "Salin"); }, 2500); }, gagal); }
      catch (e) { gagal(); }
    });
  });
})();
