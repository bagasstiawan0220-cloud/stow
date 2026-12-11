// ====== DATA PRODUK — ganti nama, harga, dan foto sesuai produk Anda ======
const WA_NUMBER = "6285775495481"; // nomor WhatsApp toko, format 62xxxxxxxxxx
const PRODUCTS = [
  { id:1, nama:"Tote Bunga Krem", kategori:"Tote", harga:1250000, bahan:"Krem dengan motif bunga hitam, tali tangan anyaman hitam-putih dan aksen merah", foto:"images/produk-1.png" },
  { id:2, nama:"Boston Floral", kategori:"Tas Tangan", harga:1150000, bahan:"Motif cokelat dengan bunga warna-warni, dua handle dan tali panjang", foto:"images/produk-2.png" },
  { id:3, nama:"Hobo Sage", kategori:"Tas Bahu", harga:980000, bahan:"Hijau sage lembut, bentuk bulan sabit, dengan charm manik-manik", foto:"images/produk-3.png" },
  { id:4, nama:"Baguette Mocha", kategori:"Tas Bahu", harga:720000, bahan:"Cokelat tua, gesper emas, tali bahu dan tali silang", foto:"images/produk-4.png" },
  { id:5, nama:"Tote Noir", kategori:"Tote", harga:890000, bahan:"Hitam bertekstur, bentuk tegas, tali serut di kedua sisi", foto:"images/produk-5.png" },
  { id:6, nama:"Satchel Kastanye", kategori:"Tas Tangan", harga:1050000, bahan:"Cokelat kemerahan, handle melengkung, bisa dipakai sling", foto:"images/produk-6.png" },
  { id:7, nama:"Top Handle Krem", kategori:"Tas Tangan", harga:1450000, bahan:"Krem polos, kunci emas, tali bahu bisa dilepas", foto:"images/produk-7.png" },
  { id:8, nama:"Tote Anyam Blush", kategori:"Tote", harga:1350000, bahan:"Anyaman merah muda pucat, pengait emas, handle atas", foto:"images/produk-8.png" },
  { id:9, nama:"Top Handle Camel", kategori:"Tas Tangan", harga:1450000, bahan:"Cokelat camel, kunci emas, tali bahu bisa dilepas", foto:"images/produk-9.png" },
  { id:10, nama:"Tas Tangan Medali", kategori:"Tas Tangan", harga:850000, bahan:"Hitam dengan jahitan anyam, medali emas, gantungan dan tali silang", foto:"images/produk-10.png" }
];


// Warna per produk. Tambah warna lain: ["Nama", "#hex"]. Opsional: foto2 (foto kedua untuk efek hover) di PRODUCTS.
const WARNA = {
  1:[["Krem","#dcc7a8"]], 2:[["Cokelat floral","#6b5648"]], 3:[["Sage","#8fb09f"]], 4:[["Mocha","#3b2420"]], 5:[["Hitam","#1f1f1f"]],
  6:[["Kastanye","#8a4a32"]], 7:[["Krem","#e6dccb"]], 8:[["Blush","#e0bfb2"]], 9:[["Camel","#b98a56"]], 10:[["Hitam","#1f1f1f"]]
};
// Ukuran (opsional), isi seperti "30 x 22 x 12 cm". Kosong = pembeli diarahkan bertanya via WhatsApp.
const UKURAN = {1:"",2:"",3:"",4:"",5:"",6:"",7:"",8:"",9:"",10:""};

const $ = s => document.querySelector(s);
const rp = n => "Rp" + n.toLocaleString("id-ID");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const prod = id => PRODUCTS.find(p => p.id === id);
const key = i => i.id + "|" + i.warna;
let cart = [];
try { cart = JSON.parse(localStorage.getItem("stow-cart")) || []; } catch(e) {}
cart = cart.filter(i => prod(i.id) && i.warna);
const save = () => { try { localStorage.setItem("stow-cart", JSON.stringify(cart)); } catch(e) {} };
function addToCart(id, warna, qty){
  const k = id + "|" + warna, it = cart.find(i => key(i) === k);
  it ? it.qty += qty : cart.push({id, warna, qty});
  save(); renderCart(); toast("Ditambahkan ke keranjang"); stowyCheer();
}

// Katalog
let filter = "Semua";
function renderFilters(){
  const cats = ["Semua", ...new Set(PRODUCTS.map(p => p.kategori))];
  $("#filters").innerHTML = cats.map(c => `<button aria-pressed="${c===filter}" data-c="${c}">${c}</button>`).join("");
}
function renderGrid(){
  const list = PRODUCTS.filter(p => filter==="Semua" || p.kategori===filter);
  $("#grid").innerHTML = list.map(p => `
    <article class="card" data-id="${p.id}">
      <div class="pic" tabindex="0" role="button" aria-label="Lihat detail ${p.nama}">
        <div class="ph">Letakkan foto di<br>${p.foto}</div>
        <img src="${p.foto}" alt="${p.nama}" loading="lazy" onerror="this.previousElementSibling.style.display='grid';this.remove()">
        ${p.foto2 ? `<img class="alt" src="${p.foto2}" alt="" loading="lazy" onerror="this.remove()">` : ""}
        <span class="hint">Lihat detail</span></div>
      <h3>${p.nama}</h3><p class="meta">${p.bahan}</p>
      <div class="row"><span class="price">${rp(p.harga)}</span>
        <button class="add" data-id="${p.id}">Tambah</button></div>
    </article>`).join("");
}
$("#filters").addEventListener("click", e => {
  const b = e.target.closest("button"); if(!b) return;
  filter = b.dataset.c; renderFilters(); renderGrid();
});
$("#grid").addEventListener("click", e => {
  const card = e.target.closest(".card"); if(!card) return;
  const id = +card.dataset.id;
  if (e.target.closest(".add")) addToCart(id, WARNA[id][0][0], 1);
  else if (e.target.closest(".pic, h3")) openModal(id);
});
$("#grid").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.classList.contains("pic")) openModal(+e.target.closest(".card").dataset.id);
});
// Zoom mengikuti kursor (komputer saja)
$("#grid").addEventListener("mousemove", e => {
  const pic = e.target.closest(".pic"); if(!pic) return;
  const r = pic.getBoundingClientRect();
  pic.style.setProperty("--x", ((e.clientX-r.left)/r.width*100)+"%");
  pic.style.setProperty("--y", ((e.clientY-r.top)/r.height*100)+"%");
});

// Tampilan cepat produk
let lastFocus = null;
function openModal(id){
  const p = prod(id), cols = WARNA[id] || [["Standar","#ccc"]];
  let warna = cols[0][0], qty = 1;
  const wa = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Halo Stow, saya mau tanya ukuran "+p.nama)}`;
  lastFocus = document.activeElement; stowyCancel(); document.body.classList.add("ov-m");
  const sn = sents(INFO[id]);
  $("#modal").innerHTML = `<div class="m-card">
    <button class="m-close" aria-label="Tutup">Tutup</button>
    <div class="m-pic"><img src="${p.foto}" alt="${p.nama}"></div>
    <div class="m-info">
      <p class="m-cat">${p.kategori}</p><h2>${p.nama}</h2><p class="m-price">${rp(p.harga)}</p>
      <p class="m-desc">${p.bahan}</p>
      <div class="m-row"><span>Warna: <b id="wName">${warna}</b></span>
        <div class="sw">${cols.map((c,i) => `<button style="--c:${c[1]}" aria-label="${c[0]}" aria-pressed="${i===0}" data-w="${c[0]}"></button>`).join("")}</div></div>
      <p class="m-row">${UKURAN[id] ? "Ukuran: "+UKURAN[id] : `Ukuran: <a href="${wa}" target="_blank" rel="noopener">tanyakan lewat WhatsApp</a>`}</p>
      <div class="m-stowy">${MASCOT(40)}<p><b>Kata Stowy:</b> <span id="mSay">${sn[0]}</span> <a href="${waTanya(p)}" target="_blank" rel="noopener">Pesan lewat WhatsApp</a></p></div>
      <div class="m-buy"><div class="qty"><button data-q="-1" aria-label="Kurangi">−</button><span id="mQty">1</span><button data-q="1" aria-label="Tambah">+</button></div>
        <button class="btn" id="mAdd">Tambah ke keranjang</button></div>
    </div></div>`;
  const m = $("#modal"); m.classList.add("on"); m.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden"; m.querySelector(".m-close").focus();
  if (sn[1]) setTimeout(() => { const t = $("#mSay"); if (t && m.classList.contains("on")) t.textContent = sn[1]; }, 3400);
  m.onclick = e => {
    if (e.target === m || e.target.closest(".m-close")) return closeModal();
    const sw = e.target.closest("[data-w]");
    if (sw){ warna = sw.dataset.w; $("#wName").textContent = warna;
      m.querySelectorAll("[data-w]").forEach(b => b.setAttribute("aria-pressed", b===sw)); }
    const q = e.target.closest("[data-q]");
    if (q){ qty = Math.max(1, qty + +q.dataset.q); $("#mQty").textContent = qty; }
    if (e.target.closest("#mAdd")){ addToCart(id, warna, qty); closeModal(); setDrawer(true); }
  };
}
function closeModal(){
  document.body.classList.remove("ov-m");
  const m = $("#modal"); m.classList.remove("on"); m.setAttribute("aria-hidden","true");
  document.body.style.overflow = ""; lastFocus && lastFocus.focus();
}

// Keranjang
function renderCart(){
  const rows = cart.map(i => ({...prod(i.id), warna:i.warna, qty:i.qty, k:key(i)}));
  const count = rows.reduce((a,r) => a+r.qty, 0);
  const total = rows.reduce((a,r) => a+r.qty*r.harga, 0);
  $("#cartCount").textContent = count;
  $("#total").textContent = rp(total);
  $("#checkout").style.display = count ? "" : "none";
  $("#items").innerHTML = count ? rows.map(r => `
    <div class="line">
      <div class="t"><img src="${r.foto}" alt="" onerror="this.remove()"></div>
      <div><h4>${r.nama}</h4><small>${r.warna} · ${rp(r.harga)}</small>
        <div class="qty"><button data-a="min" data-k="${r.k}" aria-label="Kurangi">−</button>
        <span>${r.qty}</span><button data-a="plus" data-k="${r.k}" aria-label="Tambah">+</button></div></div>
      <div style="text-align:right"><strong>${rp(r.qty*r.harga)}</strong><br>
        <button class="rm" data-a="rm" data-k="${r.k}">Hapus</button></div>
    </div>`).join("") : `<p class="empty">Keranjang masih kosong. Pilih tas dari katalog untuk memulai.</p>`;
}
$("#items").addEventListener("click", e => {
  const b = e.target.closest("button[data-a]"); if(!b) return;
  const i = cart.find(x => key(x) === b.dataset.k); if(!i) return;
  if(b.dataset.a==="plus") i.qty++; else if(b.dataset.a==="min") i.qty--; else i.qty = 0;
  cart = cart.filter(x => x.qty>0); save(); renderCart();
});
function setDrawer(on){
  document.body.classList.toggle("ov-d", on);
  $("#drawer").classList.toggle("on", on); $("#overlay").classList.toggle("on", on);
  $("#drawer").setAttribute("aria-hidden", !on);
}
$("#openCart").onclick = () => setDrawer(true);
$("#closeCart").onclick = $("#overlay").onclick = () => setDrawer(false);
document.addEventListener("keydown", e => { if (e.key==="Escape"){ setDrawer(false); closeModal(); } });

// Pesanan → WhatsApp
$("#checkout").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const rows = cart.map(i => ({...prod(i.id), warna:i.warna, qty:i.qty}));
  const total = rows.reduce((a,r) => a+r.qty*r.harga, 0);
  const kode = "STW-" + Date.now().toString().slice(-6);
  const teks = [`Halo Stow, saya ingin memesan (${kode}):`, "",
    ...rows.map(r => `• ${r.nama} (${r.warna}) × ${r.qty} = ${rp(r.qty*r.harga)}`), "",
    `Total: ${rp(total)} (belum termasuk ongkir)`, "",
    `Nama: ${f.get("nama")}`, `WhatsApp: ${f.get("hp")}`, `Alamat: ${f.get("alamat")}`].join("\n");
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(teks)}`, "_blank");
  cart = []; save(); renderCart(); setDrawer(false); e.target.reset();
  toast(`Pesanan ${kode} dikirim ke WhatsApp`);
});

// Kontak → WhatsApp
$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Halo Stow, saya ${f.get("nama")}.\n\n${f.get("pesan")}`)}`, "_blank");
  e.target.reset();
});

// Transisi geser antar bagian saat menu ditekan
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'); if(!a || a.getAttribute("href")==="#") return;
  const hash = a.getAttribute("href"), t = hash==="#top" ? document.body : document.querySelector(hash);
  if(!t) return; e.preventDefault();
  const y = hash==="#top" ? 0 : t.getBoundingClientRect().top + scrollY - 70;
  if (reduce){ scrollTo({top:y}); return; }
  const m = $("#main"), dir = y > scrollY ? 1 : -1;
  m.style.transition = "transform .26s ease-in, opacity .26s ease-in";
  m.style.transform = `translateX(${-dir*48}px)`; m.style.opacity = 0;
  setTimeout(() => {
    scrollTo({top:y, behavior:"instant"});
    m.style.transition = "none"; m.style.transform = `translateX(${dir*48}px)`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      m.style.transition = "transform .45s cubic-bezier(.2,.7,.2,1), opacity .45s";
      m.style.transform = ""; m.style.opacity = 1;
    }));
    history.replaceState(null, "", hash);
  }, 260);
});

function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2200);
}
$("#yr").textContent = new Date().getFullYear();
renderFilters(); renderGrid(); renderCart();

// ====== STOWY: maskot pemandu (tanpa kotak obrolan) ======
const MASCOT = (s=48) => `<svg class="mascot" data-mood="normal" width="${s}" height="${Math.round(s*1.18)}" viewBox="0 0 100 118" aria-hidden="true"><g class="leg-l"><path d="M38 90v14" stroke="#5b3d2c" stroke-width="5" stroke-linecap="round"/><ellipse cx="35" cy="107" rx="7" ry="4" fill="#3d281d"/></g><g class="leg-r"><path d="M62 90v14" stroke="#5b3d2c" stroke-width="5" stroke-linecap="round"/><ellipse cx="65" cy="107" rx="7" ry="4" fill="#3d281d"/></g><g class="bd"><g class="arm-l"><path d="M18 58q-11 5-9 19" fill="none" stroke="#5b3d2c" stroke-width="5" stroke-linecap="round"/><circle cx="9" cy="78" r="4" fill="#e4d6c3"/></g><g class="arm-r"><path d="M82 58l7 8" fill="none" stroke="#5b3d2c" stroke-width="5" stroke-linecap="round"/><g class="fore"><path d="M89 66q2 6 2 11" fill="none" stroke="#5b3d2c" stroke-width="5" stroke-linecap="round"/><circle cx="91" cy="78" r="4" fill="#e4d6c3"/></g></g><path class="handle" d="M37 36c0-21 26-21 26 0" fill="none" stroke="#5b3d2c" stroke-width="5" stroke-linecap="round"/><path d="M22 34h56l5 50c.3 3.5-2 6-5.5 6H22.5c-3.5 0-5.8-2.5-5.5-6z" fill="#5b3d2c"/><path d="M22 34h56l1.5 10c-10 7-48 7-59 0z" fill="#7a553f"/><rect x="47" y="40" width="6" height="9" rx="1.5" fill="#e4d6c3"/><g class="e-n"><g class="gl"><g class="bl"><ellipse cx="37" cy="64" rx="3.2" ry="4" fill="#fbf8f3"/><ellipse cx="63" cy="64" rx="3.2" ry="4" fill="#fbf8f3"/></g></g></g><g class="e-h" fill="none" stroke="#fbf8f3" stroke-width="2.4" stroke-linecap="round"><path d="M33 65q4-6 8 0M59 65q4-6 8 0"/></g><g class="e-g" fill="none" stroke="#fbf8f3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M33 60l8 4-8 4M67 60l-8 4 8 4"/></g><circle cx="29" cy="73" r="3.2" fill="#a98260" opacity=".75"/><circle cx="71" cy="73" r="3.2" fill="#a98260" opacity=".75"/><path class="m-s" d="M43 73q7 6 14 0" fill="none" stroke="#fbf8f3" stroke-width="2" stroke-linecap="round"/><g class="m-o"><path d="M41 72q9 14 18 0z" fill="#3d281d"/><path d="M46 78q4-3 8 0q-4 3-8 0z" fill="#a98260"/></g></g></svg>`;

// Penjelasan tiap produk (berdasarkan foto). Ubah sesuai produk asli Anda.
const INFO = {
  1:"Tote krem dengan motif bunga hitam. Tali tangannya anyaman, jadi sudah menarik tanpa aksesori tambahan.",
  2:"Bentuk boston dengan dua handle dan tali panjang. Bisa dijinjing atau disilang.",
  3:"Hobo hijau sage yang lembut. Charm manik-maniknya bikin tampil beda.",
  4:"Tas bahu cokelat tua yang ramping, dengan gesper emas. Ada tali bahu dan tali silang.",
  5:"Tote hitam yang tegas dan rapi. Mudah dipadukan dengan pakaian apa saja.",
  6:"Satchel cokelat kemerahan dengan handle melengkung. Ada tali sling juga, dan tampilannya rapi untuk ke kantor.",
  7:"Top handle krem dengan kunci emas. Tali bahunya bisa dilepas.",
  8:"Tote anyam warna blush dengan pengait emas. Lembut dan cocok untuk acara.",
  9:"Top handle camel dengan kunci emas. Warnanya hangat dan mudah dipadukan.",
  10:"Tas tangan hitam dengan medali emas dan gantungan. Dilengkapi tali silang."
};
const NEEDS = {
  kerja:{label:"Untuk kerja", sub:"Rapi dan siap ke kantor", intro:"Untuk ke kantor, aku suka yang ini.", ids:[6,5,9]},
  kuliah:{label:"Untuk kuliah", sub:"Praktis dibawa tiap hari", intro:"Untuk kuliah, ini yang enak dibawa tiap hari.", ids:[5,2,1], note:"Kalau mau memastikan muat laptop, tanyakan ukurannya ke admin ya."},
  santai:{label:"Untuk santai", sub:"Ringan untuk jalan-jalan", intro:"Untuk jalan santai, aku pilih yang ini.", ids:[3,4,2]},
  acara:{label:"Untuk acara", sub:"Tampil elegan", intro:"Untuk acara, ini yang tampil elegan.", ids:[8,7,10]}
};
const waTanya = p => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Halo Stow, saya tertarik dengan ${p.nama} (${rp(p.harga)}). Apakah masih tersedia?`)}`;
const sents = t => t.split(/(?<=\.)\s+/);
const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 50) : ms));

// Ekspresi: sentuhan pertama = senang, sentuhan cepat berulang = tertawa geli
function stowyReact(m, mood){
  if(!m) return; clearTimeout(m._t);
  m.dataset.mood = mood; m.classList.remove("hop","shake"); void m.getBoundingClientRect();
  m.classList.add(mood==="giggle" ? "shake" : "hop");
  m._t = setTimeout(() => { m.dataset.mood = "normal"; m.classList.remove("hop","shake"); }, mood==="giggle" ? 1700 : 1000);
}
let _hits = [];
document.addEventListener("click", e => {
  const m = e.target.closest(".mascot"); if(!m) return;
  const n = Date.now(); _hits = _hits.filter(t => n-t < 1800); _hits.push(n);
  stowyReact(m, _hits.length >= 3 ? "giggle" : "happy");
});

const W = 200, H = 236;
let el, mas, say, help, ch, cur, atHome = true, touring = false, token = 0, chipFns = [], visiting = 0, dwell;
const home = () => { const s = innerWidth < 700 ? .34 : .42; return {x: innerWidth-W*s-16, y: innerHeight-H*s-16, s}; };
const center = () => { const s = innerWidth < 700 ? .72 : 1; return {x: innerWidth/2-W*s/2, y: Math.max(16, innerHeight*.5-H*s-34), s}; };
const beside = card => { const r = card.querySelector(".pic").getBoundingClientRect(), s = .42;
  return {x: Math.min(innerWidth-W*s-8, r.right-W*s*.85), y: Math.max(76, r.top-H*s*.5), s}; };
function setPos(p, anim=true){
  cur = p; if(!anim) el.style.transition = "none";
  el.style.transform = `translate(${p.x}px,${p.y}px) scale(${p.s})`;
  if(!anim){ void el.offsetWidth; el.style.transition = ""; }
}
function syncHelp(){
  const h = home(); help.style.right = (innerWidth-h.x+10)+"px"; help.style.bottom = (16+H*h.s/2-18)+"px";
  help.classList.toggle("off", !atHome || ch.classList.contains("open"));
  el.classList.toggle("away", !atHome && !ch.classList.contains("open"));
}
async function moveTo(p){
  hideSay(); atHome = false; syncHelp();
  mas.classList.add("walking"); setPos(p); await wait(1150); mas.classList.remove("walking");
}
async function goHome(){
  const my = token; await moveTo(home()); if(token === my){ atHome = true; syncHelp(); }
}
function hideSay(){ say.classList.remove("on"); }
function placeSay(){
  const p = cur, w = W*p.s, h = H*p.s, bw = say.offsetWidth, bh = say.offsetHeight; let x, y;
  const near = !atHome && !ch.classList.contains("open");
  if(near && p.y > bh+90){ x = Math.max(8, Math.min(innerWidth-bw-8, p.x+w-bw)); y = p.y-bh-6; }
  else if(p.x > bw+20){ x = p.x-bw-8; y = p.y+h*.15; }
  else if(innerWidth-(p.x+w) > bw+20){ x = p.x+w+8; y = p.y+h*.15; }
  else { x = Math.max(8, Math.min(innerWidth-bw-8, p.x+w/2-bw/2)); y = Math.max(8, p.y-bh-8); }
  say.style.transform = `translate(${x}px,${Math.max(8,y)}px)`;
}
async function sayOne(c){
  if(typeof c === "string") c = {t:c};
  if(say.classList.contains("on")){ say.classList.remove("on"); await wait(250); }
  chipFns = [];
  say.innerHTML = `<span>${c.t}</span>` + (c.chips ? `<div class="chips">${c.chips.map((k,i) => k.href
    ? `<a href="${k.href}" target="_blank" rel="noopener">${k.l}</a>` : (chipFns[i] = k.fn, `<button data-i="${i}">${k.l}</button>`)).join("")}</div>` : "");
  say.style.pointerEvents = c.chips ? "auto" : "none";
  placeSay(); say.classList.add("on");
}
const chipsFor = id => [{l:"Lihat detail", fn:() => openModal(id)}, {l:"Pesan via WhatsApp", href:waTanya(prod(id))}];

// Stowy mengunjungi sebuah produk dan berkomentar satu kalimat demi satu kalimat
async function visit(id){
  const card = document.querySelector(`.card[data-id="${id}"]`); if(!card) return;
  const my = ++token; visiting = id; await moveTo(beside(card)); if(token !== my) return;
  for(const t of sents(INFO[id])){ await sayOne(t); await wait(3300); if(token !== my) return; }
  visiting = 0; goHome();
}
function stowyCancel(){
  token++; touring = false; visiting = 0; clearTimeout(dwell);
  document.querySelectorAll(".card.pick").forEach(c => c.classList.remove("pick"));
  if(el && !atHome){ hideSay(); goHome(); } else if(say) hideSay();
}
async function stowyCheer(){
  if(!el || ch.classList.contains("open")) return;
  const lines = ["Pilihan bagus, kak!", "Sudah masuk keranjang ya.", "Selera kakak bagus."];
  stowyReact(mas, "happy"); await sayOne(lines[Math.floor(Math.random()*lines.length)]);
  const my = token; await wait(2600); if(token === my) hideSay();
}
async function tour(k){
  const my = ++token, n = NEEDS[k]; touring = true;
  filter = "Semua"; renderFilters(); renderGrid();
  n.ids.forEach(id => document.querySelector(`.card[data-id="${id}"]`).classList.add("pick"));
  document.querySelector('nav a[href="#katalog"]').click(); await moveTo(home()); await wait(300);
  for(let i = 0; i < n.ids.length; i++){
    const id = n.ids[i], card = document.querySelector(`.card[data-id="${id}"]`);
    card.scrollIntoView({block:"center", behavior: reduce ? "auto" : "smooth"}); await wait(900); if(token !== my) return;
    await moveTo(beside(card)); if(token !== my) return;
    if(i === 0){ await sayOne(n.intro); await wait(2300); if(token !== my) return; }
    await sayOne({t:sents(INFO[id])[0], chips:chipsFor(id)}); await wait(4300); if(token !== my) return;
  }
  touring = false; document.querySelectorAll(".card.pick").forEach(c => c.classList.remove("pick"));
  await goHome(); if(token !== my) return;
  await sayOne(n.note || "Mau kucarikan yang lain? Tekan tombol di sebelahku."); await wait(4200); if(token === my) hideSay();
}
function closeChooser(){
  el.classList.remove("stage"); ch.classList.remove("open","show"); document.body.style.overflow = "";
  try{ sessionStorage.setItem("stowy-intro","1"); }catch(e){}
}
async function openChooser(first){
  const my = ++token; hideSay(); el.classList.add("stage"); ch.classList.add("open"); document.body.style.overflow = "hidden"; syncHelp();
  if(first){
    setPos(center(), false); mas.classList.add("enter","wave"); atHome = false; syncHelp(); await wait(800);
    if(token !== my) return; await sayOne("Halo, kak! Aku Stowy."); await wait(2300);
    if(token !== my) return; mas.classList.remove("wave","enter");
  } else { atHome = false; await moveTo(center()); if(token !== my) return; }
  await sayOne("Cari tas untuk apa hari ini?"); ch.classList.add("show");
}
(function initStowy(){
  document.body.insertAdjacentHTML("beforeend", `<div class="stowy" id="stowy" aria-label="Stowy, asisten Stow">${MASCOT(W)}</div>
    <div class="s-say" id="sSay" role="status" aria-live="polite"></div>
    <button class="s-help" id="sHelp">Bantu pilih tas</button>
    <div class="chooser" id="chooser" role="dialog" aria-label="Pilih kebutuhan tas"><div class="ch-in">
      <div class="ch-grid">${Object.entries(NEEDS).map(([k,n]) => `<button data-k="${k}"><b>${n.label}</b><span>${n.sub}</span></button>`).join("")}</div>
      <button class="ch-skip" id="chSkip">Lihat-lihat dulu</button></div></div>`);
  el = $("#stowy"); mas = el.querySelector(".mascot"); say = $("#sSay"); help = $("#sHelp"); ch = $("#chooser");
  say.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if(b){ chipFns[+b.dataset.i](); } });
  ch.addEventListener("click", e => {
    const b = e.target.closest("[data-k]");
    if(b){ closeChooser(); tour(b.dataset.k); }
    else if(e.target === ch || e.target.closest("#chSkip")){ token++; closeChooser(); goHome(); }
  });
  help.onclick = () => { stowyCancel(); openChooser(false); };
  document.addEventListener("keydown", e => { if(e.key === "Escape"){ if(ch.classList.contains("open")){ token++; closeChooser(); goHome(); } else stowyCancel(); } });
  addEventListener("resize", () => { if(atHome) setPos(home(), false); syncHelp(); });
  addEventListener("scroll", () => { if(!touring && !atHome && !ch.classList.contains("open") && visiting) stowyCancel(); }, {passive:true});
  if(matchMedia("(hover:hover)").matches){
    $("#grid").addEventListener("mouseover", e => {
      const c = e.target.closest(".card"), f = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(".card") : null;
      if(f && f !== c && visiting === +f.dataset.id && !touring) stowyCancel();
      if(c && c !== f && !touring){ clearTimeout(dwell); dwell = setTimeout(() => visit(+c.dataset.id), 1600); }
      if(!c){ clearTimeout(dwell); }
    });
    $("#grid").addEventListener("mouseleave", () => { clearTimeout(dwell); if(visiting && !touring) stowyCancel(); });
  }
  let seen = false; try{ seen = sessionStorage.getItem("stowy-intro"); }catch(e){}
  if(seen){ setPos(home(), false); atHome = true; syncHelp(); } else openChooser(true);
})();
