let CART = [];
const CONFIG = {
  brand: "SJS Snack",
  whatsappNumberInternational: "6285783924151",
  whatsappDefaultMessage: "Halo SJS Snack! Untuk Lokasi Lengkapnya dimana ?",
  mapsLat: -5.374128, // SJS Snack Location
  mapsLng: 105.213898,
  instagram: "https://www.instagram.com/rispaindayani?igsh=MWdrbjB2MGI5ODc3dw==",
  tiktok: "https://www.tiktok.com/@21rispahasan?_r=1&_t=ZS-92LYGrTEuxh",
  facebook: "https://facebook.com/"
};

const PRODUCTS = [
  { id: 1, img: "basreng pedas.jpg", name: "Basreng Pedas Level 2", category: "Basreng", taste: "Pedas", badge: "Best Seller", price: 15000, unit: "pcs", desc: "Basreng renyah dengan pedas nendang, cocok buat pecinta pedas." },
  { id: 2, img: "basreng original.jpg", name: "Basreng Original", category: "Basreng", taste: "Original", badge: "Favorit", price: 12000, unit: "pcs", desc: "Rasa gurih original, renyah, cocok untuk semua umur." },
  { id: 3, img: "keripik balado.jpg", name: "Keripik Balado", category: "Keripik", taste: "Balado", badge: "Best Seller", price: 14000, unit: "pcs", desc: "Balado manis pedas yang nagih, kriuk maksimal." },
  { id: 4, img: "keripik kentang.jpg", name: "Keripik Kentang", category: "Keripik", taste: "Kentang", badge: "New", price: 14000, unit: "pcs", desc: "Aroma Kentang smoky, cocok jadi cemilan nonton." },
  { id: 5, img: "MakaroniPedas.webp", name: "Makaroni Pedas", category: "Lainnya", taste: "Pedas", badge: "Spicy", price: 13000, unit: "pcs", desc: "Makaroni kriuk dengan bumbu pedas gurih." },
  { id: 6, img: "kripik singkong original.jpg", name: "Keripik Singkong Original", category: "Keripik", taste: "Original", badge: "Classic", price: 11000, unit: "pcs", desc: "Keripik singkong tipis, gurih klasik, cocok buat stok di rumah." }
];

const $ = (q) => document.querySelector(q);
const $$ = (q) => document.querySelectorAll(q);

function formatIDR(n) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}
function waLink(message) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${CONFIG.whatsappNumberInternational}?text=${text}`;
}
function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { t.style.display = "none"; }, 4000);
}

function initSnackBackgroundPhotos() {
  const wrap = document.getElementById("snackBg");
  if (!wrap) return;

  const images = [
    "animasi keripik.png",
    "animasi keripik.png",
    "animasi basreng.png",
    "animasi basreng.png"
  ];

  const total = 16;
  for (let i = 0; i < total; i++) {
    const img = document.createElement("img");
    img.className = "snack-float";
    img.alt = "";
    img.decoding = "async";
    img.loading = "lazy";
    img.src = images[Math.floor(Math.random() * images.length)];

    const x = Math.random() * 100;
    const w = 38 + Math.random() * 70;
    const dur = 10 + Math.random() * 18;
    const delay = -Math.random() * dur;
    const swayDur = 2.8 + Math.random() * 4.2;
    const spinDur = 5 + Math.random() * 8;

    img.style.setProperty("--x", `${x}%`);
    img.style.setProperty("--w", `${w}px`);
    img.style.setProperty("--dur", `${dur}s`);
    img.style.setProperty("--swayDur", `${swayDur}s`);
    img.style.setProperty("--spinDur", `${spinDur}s`);
    img.style.animationDelay = `${delay}s`;

    wrap.appendChild(img);
  }
}

// --- SMART ONGKIR SYSTEM (GPS + Leaflet + OSRM + Reverse Geo) ---
let lastOngkir = null;
let lastJarakKm = null;
let lastDetectedAddress = null; // Store fetched address
let map = null;
let userMarker = null;
let storeMarker = null;

const TARIF_PER_KM = 2500;
const STORE_POS = [CONFIG.mapsLat, CONFIG.mapsLng];

function initSmartOngkir() {
  const mapContainer = document.getElementById("smartMap");
  if (!mapContainer) return;

  // 1. Init Map
  map = L.map('smartMap').setView(STORE_POS, 13);

  // 2. Add Tile Layer (OpenStreetMap - Free)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  // 3. Add Store Marker (Fixed)
  storeMarker = L.marker(STORE_POS).addTo(map)
    .bindPopup("<b>🏠 SJS Snack</b><br>Lokasi Pengiriman").openPopup();

  // 4. GPS Button Handler
  const btnGps = document.getElementById("btnGps");
  if (btnGps) {
    btnGps.addEventListener("click", () => {
      if (!navigator.geolocation) {
        showToast("Browser tidak support GPS.");
        return;
      }

      btnGps.textContent = "⏳ Mencari lokasi...";
      btnGps.disabled = true;

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setUserLocation(lat, lng);
          btnGps.textContent = "📍 Lokasi Ditemukan";
          btnGps.disabled = false;
          showToast("Lokasi ditemukan! Alamat akan dicari...");
        },
        (err) => {
          console.error(err);
          showToast("Gagal mendeteksi lokasi. Pastikan GPS aktif.");
          btnGps.textContent = "📍 Coba Lagi";
          btnGps.disabled = false;
        },
        { enableHighAccuracy: true }
      );
    });
  }
}

function setUserLocation(lat, lng) {
  const userPos = [lat, lng];

  if (userMarker) map.removeLayer(userMarker);

  userMarker = L.marker(userPos, { draggable: true }).addTo(map);
  userMarker.bindPopup("<b>📍 Lokasi Kamu</b><br>Geser untuk akurasi").openPopup();

  const bounds = L.latLngBounds([STORE_POS, userPos]);
  map.fitBounds(bounds, { padding: [50, 50] });

  calculateLogic(lat, lng);

  userMarker.on('dragend', function (e) {
    const coord = e.target.getLatLng();
    calculateLogic(coord.lat, coord.lng);
  });
}

function calculateLogic(lat, lng) {
  // 1. Calculate Route (Distance)
  calculateRoute(lat, lng);

  // 2. Get Address (Reverse Geocoding)
  getReverseGeocoding(lat, lng);
}

function calculateRoute(userLat, userLng) {
  const storeLat = STORE_POS[0];
  const storeLng = STORE_POS[1];
  const url = `https://router.project-osrm.org/route/v1/driving/${storeLng},${storeLat};${userLng},${userLat}?overview=false`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data.routes && data.routes.length > 0) {
        const meters = data.routes[0].distance;
        const km = (meters / 1000).toFixed(1);
        updateOngkirUI(km);
      } else {
        const dist = map.distance(STORE_POS, [userLat, userLng]);
        updateOngkirUI((dist / 1000).toFixed(1));
      }
    })
    .catch(err => {
      console.error("OSRM Error", err);
      const dist = map.distance(STORE_POS, [userLat, userLng]);
      updateOngkirUI((dist / 1000).toFixed(1));
    });
}

function getReverseGeocoding(lat, lng) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data && data.display_name) {
        lastDetectedAddress = data.display_name;
        // Update UI prompt or Toast
        // showToast("Alamat terdeteksi: " + data.address.road || "Lokasi");

        // Auto-fill Cart Address if element exists
        const cartAddr = $("#cartAddress");
        if (cartAddr) {
          cartAddr.value = lastDetectedAddress;
          // Optional: visual feedback
          cartAddr.style.borderColor = "#22c55e";
        }

        // Update Ongkir Hint text
        $("#hasilOngkir").innerHTML += `<div style='font-size:11px; font-weight:400; color:#374151; margin-top:4px; line-height:1.2; max-width:200px;'>${lastDetectedAddress.split(",")[0]}...</div>`;
      }
    })
    .catch(err => console.error("Geocoding error", err));
}

function updateOngkirUI(kmStr) {
  const km = parseFloat(kmStr);
  lastJarakKm = km;
  lastOngkir = Math.round(km * TARIF_PER_KM);

  $("#jarakKm").value = lastJarakKm;
  $("#hasilOngkir").textContent = formatIDR(lastOngkir);

  const distInput = $("#cartDist");
  if (distInput) distInput.value = lastJarakKm;

  updateAllWaLinks();
}


function initLinks() {
  const waHref = waLink(CONFIG.whatsappDefaultMessage);

  ["#waTop", "#waHero", "#waCatalog", "#waMaps", "#waFooter"].forEach(id => {
    const el = $(id);
    if (el) el.href = waHref;
  });

  const waNum = $("#waNumberText");
  if (waNum) waNum.textContent = `+${CONFIG.whatsappNumberInternational}`;

  const ig = $("#igLink"), tt = $("#ttLink"), fb = $("#fbLink");
  if (ig) ig.href = CONFIG.instagram;
  if (tt) tt.href = CONFIG.tiktok;
  if (fb) fb.href = CONFIG.facebook;

  const mapsURL = `https://maps.app.goo.gl/LnsGpE42tDdBBy8G9`;
  const btnMaps = $("#btnOpenMaps");
  if (btnMaps) btnMaps.href = mapsURL;

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

function productCard(p) {
  const price = formatIDR(p.price);
  const tagLine = `${p.category} • ${p.taste}${p.badge ? " • " + p.badge : ""}`;

  let ongkirText = "";
  if (lastOngkir && lastJarakKm) {
    ongkirText = `\nPerkiraan ongkir: ${formatIDR(lastOngkir)} (jarak sekitar ${lastJarakKm.toFixed(1)} km).`;
  }

  const waMsg =
    `Halo ${CONFIG.brand}! Saya mau pesan:
- ${p.name} (1 ${p.unit})
Harga: ${price}${ongkirText}

Tolong info stok & ongkir fix ya.`;
  const wa = waLink(waMsg);

  const badgeLeft = (p.badge ?? p.taste);
  const tasteRight = p.taste;

  return `
        <article class="card p-card" data-id="${p.id}" aria-label="${p.name}">
          <div class="p-img">
            <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.src='images/placeholder.jpg'">
            <span class="p-badge">${badgeLeft}</span>
            <span class="p-pill">${tasteRight}</span>
          </div>

          <div class="p-body">
            <div class="p-title">
              <div>
                <div style="font-weight:1000; font-size:16px">${p.name}</div>
                <div class="muted" style="font-size:12px; margin-top:4px; font-weight:800">${tagLine}</div>
              </div>
              <div class="price">${price}</div>
            </div>

            <p class="muted" style="margin:0; font-size:13px">${p.desc}</p>

            <div class="p-actions">
              <button class="btn primary" type="button" onclick="addToCart(${p.id})">Tambah</button>
              <button class="btn" type="button" data-detail="${p.id}">Detail</button>
            </div>
          </div>
        </article>
      `;
}

function renderProducts(list) {
  $("#productGrid").innerHTML = list.map(productCard).join("");
  const empty = $("#emptyState");
  if (empty) empty.style.display = list.length ? "none" : "block";

  $$('[data-detail]').forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = Number(e.currentTarget.getAttribute("data-detail"));
      const p = PRODUCTS.find(x => x.id === id);
      if (!p) return;
      showToast(`${p.name} • ${formatIDR(p.price)} — ${p.desc}`);
    });
  });
}

function applyFilters() {
  const kategori = $("#filterKategori")?.value ?? "all";
  const rasa = $("#filterRasa")?.value ?? "all";
  const cari = ($("#filterCari")?.value ?? "").trim().toLowerCase();

  let filtered = PRODUCTS.filter(p => {
    const matchKategori = (kategori === "all") ? true : p.category === kategori;
    const matchRasa = (rasa === "all") ? true : p.taste === rasa;
    const matchCari = !cari ? true : (p.name.toLowerCase().includes(cari) || p.desc.toLowerCase().includes(cari));
    return matchKategori && matchRasa && matchCari;
  });

  filtered.sort((a, b) => {
    const aBS = (a.badge === "Best Seller") ? 1 : 0;
    const bBS = (b.badge === "Best Seller") ? 1 : 0;
    if (aBS !== bBS) return bBS - aBS;
    return a.price - b.price;
  });

  renderProducts(filtered);
}

function initButtons() {
  const reset = $("#btnReset");
  if (!reset) return;
  reset.addEventListener("click", () => {
    const fk = $("#filterKategori");
    const fr = $("#filterRasa");
    const fc = $("#filterCari");
    if (fk) fk.value = "all";
    if (fr) fr.value = "all";
    if (fc) fc.value = "";
    applyFilters();
    showToast("Filter direset.");
  });
}

function initOrderForm() {
  const form = $("#orderForm");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = $("#nama").value.trim();
    const alamat = $("#alamat").value.trim();
    const pesan = $("#pesan").value.trim();

    let ongkirText = "";
    if (lastOngkir && lastJarakKm) {
      ongkirText = `\nPerkiraan ongkir: ${formatIDR(lastOngkir)} (jarak sekitar ${lastJarakKm.toFixed(1)} km).`;
    }

    const msg =
      `Halo ${CONFIG.brand}! Saya mau pesan:
Nama: ${nama}${alamat ? "\nAlamat: " + alamat : ""}

Pesanan:
${pesan}${ongkirText}

Tolong info total & ongkir fix ya.`;
    window.open(waLink(msg), "_blank", "noopener");
  });
}

function initSlides() {
  const slides = {
    beranda: document.getElementById("beranda"),
    produk: document.getElementById("produk"),
    lokasi: document.getElementById("lokasi")
  };

  function showSlide(name) {
    Object.values(slides).forEach(s => { if (s) s.classList.remove("active-slide"); });
    if (slides[name]) slides[name].classList.add("active-slide");

    const navLinks = document.querySelectorAll("#navLinks a");
    navLinks.forEach(a => {
      if (a.dataset.slide === name) {
        a.classList.add("active");
      } else {
        a.classList.remove("active");
      }
    });
  }

  const slideLinks = document.querySelectorAll("[data-slide]");
  slideLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      const slide = link.dataset.slide;
      if (!slide) return;
      const href = link.getAttribute("href") || "";
      if (href.startsWith("#")) {
        e.preventDefault();
      }

      showSlide(slide);

      if (href.startsWith("#") && href.length > 1) {
        const target = document.querySelector(href);
        if (target) {
          setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
          if (slide === "produk" && map) {
            setTimeout(() => map.invalidateSize(), 300);
          }
        }
      } else if (slide === "beranda") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });

  showSlide("beranda");
}

// -- CART SYSTEM --
function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;

  const exist = CART.find(x => x.id === id);
  if (exist) {
    exist.qty++;
  } else {
    CART.push({ ...p, qty: 1 });
  }
  updateCartUI();
  showToast(`${p.name} (+1)`);
}

function changeQty(id, delta) {
  const idx = CART.findIndex(x => x.id === id);
  if (idx === -1) return;
  CART[idx].qty += delta;
  if (CART[idx].qty <= 0) CART.splice(idx, 1);
  updateCartUI();
}

function updateCartUI() {
  const count = CART.reduce((a, b) => a + b.qty, 0);
  $("#cartCount").textContent = count;

  const list = $("#cartItems");
  if (CART.length === 0) {
    list.innerHTML = `<div style="text-align:center; padding:40px; color:var(--muted)">Belum ada item.<br><br>Ayo jajan! 🤤</div>`;
  } else {
    list.innerHTML = CART.map(item => `
          <div class="cart-item">
            <img src="${item.img}" class="cart-item-img" onerror="this.src='images/placeholder.jpg'">
            <div class="cart-item-info">
              <div class="cart-item-title">${item.name}</div>
              <div class="cart-item-price">${formatIDR(item.price)}</div>
              <div class="cart-controls">
                <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
                <div class="qty-val">${item.qty}</div>
                <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
              </div>
            </div>
          </div>
        `).join("");
  }

  const subtotal = CART.reduce((a, b) => a + (b.price * b.qty), 0);
  $("#cartSubtotal").textContent = formatIDR(subtotal);

  const distInput = $("#cartDist");
  if (distInput && lastJarakKm) {
    distInput.value = lastJarakKm;
  }

  let ongkir = lastOngkir || 0;

  if (distInput && distInput.value) {
    const manualDist = parseFloat(distInput.value);
    if (manualDist !== lastJarakKm) {
      ongkir = manualDist * TARIF_PER_KM;
      lastJarakKm = manualDist;
      lastOngkir = ongkir;
    }
  }

  $("#cartOngkirVal").textContent = formatIDR(ongkir);
  $("#cartTotal").textContent = formatIDR(subtotal + ongkir);
}

function toggleCart(open) {
  const d = $("#cartDrawer");
  if (open) {
    d.classList.add("open");
    updateCartUI();
  } else {
    d.classList.remove("open");
  }
}

function checkoutWA() {
  if (CART.length === 0) return showToast("Keranjang kosong!");

  const namaInput = $("#cartName");
  const nama = namaInput.value.trim();
  const alamatInput = $("#cartAddress");
  const alamat = alamatInput ? alamatInput.value.trim() : "";

  if (!nama) {
    namaInput.focus();
    return showToast("Tulis nama dulu ya 🙏");
  }

  let msg = `Halo SJS Snack! Saya mau pesan:\n`;
  msg += `Nama: ${nama}\n`;
  if (alamat) msg += `Alamat: ${alamat}\n`;
  msg += `\n`;

  CART.forEach((item, i) => {
    msg += `${i + 1}. ${item.name} (${item.qty} pcs) — ${formatIDR(item.price * item.qty)}\n`;
  });

  const subtotal = CART.reduce((a, b) => a + (b.price * b.qty), 0);
  msg += `\nSubtotal: ${formatIDR(subtotal)}`;

  const ongkirVal = lastOngkir || 0;
  const jarakVal = lastJarakKm || 0;

  if (ongkirVal > 0) {
    msg += `\nOngkir: ${formatIDR(ongkirVal)} (${jarakVal} km)`;
    msg += `\nTotal: ${formatIDR(subtotal + ongkirVal)}`;
  } else {
    msg += `\n(Ongkir belum ada/gratis)`;
    msg += `\nTotal: ${formatIDR(subtotal)}`;
  }

  msg += `\n\nMohon diproses ya!`;

  window.open(waLink(msg), "_blank");
}

$("#cartFloatBtn").addEventListener("click", () => toggleCart(true));
$("#cartClose").addEventListener("click", () => toggleCart(false));
$("#cartOverlay").addEventListener("click", () => toggleCart(false));
$("#btnCheckout").addEventListener("click", checkoutWA);

const cartDistEl = $("#cartDist");
if (cartDistEl) {
  cartDistEl.addEventListener("input", updateCartUI);
}

initSnackBackgroundPhotos();
initLinks();
renderProducts(PRODUCTS);
initOrderForm();
initButtons();
initSlides();
initSmartOngkir();

["#filterKategori", "#filterRasa", "#filterCari"].forEach(sel => {
  const el = $(sel);
  if (el) el.addEventListener("input", applyFilters);
});

function updateAllWaLinks() {
  const waButtons = document.querySelectorAll(
    "#waHero, #waTop, #waCatalog, #waMaps"
  );

  let ongkirText = "";
  if (lastOngkir !== null && lastJarakKm !== null) {
    ongkirText =
      `\n\nPerkiraan ongkir: Rp ${lastOngkir.toLocaleString("id-ID")}` +
      ` (${lastJarakKm} km × Rp 2.500)`;
  }

  const pesan =
    "Halo SJS Snack, saya mau tanya harga dan stok." + ongkirText;

  const waLink =
    "https://wa.me/6285783924151" + encodeURIComponent(pesan);

  waButtons.forEach(btn => {
    if (btn) btn.href = waLink;
  });
}
