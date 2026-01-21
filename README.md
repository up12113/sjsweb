# SJS Snack — Web Toko Online UMKM 🍘

Website statis modern untuk pemesanan makanan ringan (Basreng, Keripik, dll) yang terintegrasi langsung dengan WhatsApp. Dilengkapi dengan fitur **Smart Ongkir** yang mendeteksi lokasi pengguna dan menghitung biaya pengiriman secara otomatis.

![SJS Snack Preview](sjs%20snack%20poto.jpeg)

## ✨ Fitur Unggulan

-   **🛍️ Katalog Produk**: Tampilan daftar produk yang rapi dengan badge (Best Seller, Favorit) dan filter kategori/rasa.
-   **🛒 Keranjang Belanja**: Simpan pilihan produk sementara sebelum checkout.
-   **📍 Smart Ongkir (GPS + Map)**:
    -   Deteksi lokasi otomatis menggunakan GPS browser.
    -   Peta interaktif (Leaflet.js) untuk menyesuaikan titik lokasi.
    -   Perhitungan jarak nyata (Driving Distance) via OSRM.
    -   **Auto-Fill Alamat**: Otomatis mengisi alamat lengkap (Jalan, Kelurahan) berdasarkan titik di peta.
-   **📲 WhatsApp Checkout**: Membuat pesan pemesanan otomatis yang berisi:
    -   Nama Pemesan
    -   Alamat Lengkap (Otomatis)
    -   Daftar Pesanan & Total Harga
    -   Ongkos Kirim & Jarak
-   **📱 Responsif**: Tampilan optimal di HP dan Desktop.

## 🛠️ Teknologi

-   **HTML5 & CSS3**: Struktur dan styling modern (CSS Variables, Flexbox, Grid).
-   **Vanilla JavaScript**: Logika interaktif tanpa framework berat.
-   **Leaflet.js**: Peta interaktif (OpenStreetMap).
-   **Nominatim API**: Reverse Geocoding (Koordinat ke Alamat).
-   **OSRM API**: Routing & perhitungan jarak jalan raya.

## 📂 Struktur File

```
e:\Tugas Akhir Desain Web\
├── index.html      # Struktur utama halaman
├── style.css       # Kode tampilan (Styling)
├── script.js       # Logika program (Cart, Map, WA)
├── README.md       # Dokumentasi ini
├── config.json     # (Optional) Konfigurasi tambahan
├── products.json   # (Optional) Data produk
└── images/         # Aset gambar produk & snack
```

## 🚀 Cara Menjalankan

1.  Cukup buka file `index.html` di browser (Chrome/Edge/Firefox).
2.  Pastikan koneksi internet aktif untuk memuat Peta (Leaflet) dan Font.
3.  Klik tombol "Gunakan Lokasi Saya" untuk mencoba fitur Smart Ongkir.

## 📝 Catatan Pengembang

Website ini dibuat untuk tugas akhir desain web, dengan fokus pada pengalaman pengguna (UX) yang memudahkan proses pemesanan via chat WhatsApp tanpa perlu backend yang rumit.

---
© 2026 SJS Snack
