# My Tasks — React Native To-Do List (Burgundy Premium Theme)

Aplikasi **To-Do List** berbasis **React Native (Expo)** dengan desain **Burgundy Premium Theme** yang modern, minimalis, elegan, dan responsif untuk perangkat Android maupun iOS. Seluruh data tugas disimpan secara lokal menggunakan `@react-native-async-storage/async-storage`.

## Tampilan Aplikasi

<p align="center">
  <img src="./ss-todoapp.jpeg" alt="Tampilan Aplikasi My Tasks (Burgundy Premium Theme)" width="320" />
</p>

## Fitur Utama

- **Tambah & Tandai Tugas**: Tambahkan tugas baru melalui kolom input dan tombol `+`, serta tandai selesai/belum selesai dengan menekan kartu tugas.
- **Konfirmasi Hapus Tugas**: Menampilkan dialog konfirmasi `Alert.alert` dengan pilihan **Batal** dan **Hapus** sebelum tugas dihapus.
- **Filter Tugas Dinamis**: Filter tampilan tugas berdasarkan status **Semua**, **Belum Selesai**, dan **Selesai** dengan indikator visual pada filter aktif.
- **Hapus Tugas yang Selesai**: Hapus seluruh tugas berstatus selesai sekaligus dengan konfirmasi `Alert.alert`, serta pemberitahuan jika belum ada tugas yang selesai.
- **Edit Judul Tugas**: Tekan lama (`onLongPress`) pada item tugas untuk membuka dialog edit judul dengan tombol **Simpan** dan **Batal** serta validasi agar judul tidak kosong.
- **Dashboard Ringkasan & Progress Bar**: Menampilkan jumlah total tugas, tugas belum selesai, tugas selesai, serta progress bar animasi yang diperbarui otomatis.
- **Penyimpanan Lokal Persisten**: Data tugas otomatis dimuat dan disimpan menggunakan `AsyncStorage`.

## Palet Warna (Burgundy Premium)

| Elemen | Kode Warna |
| --- | --- |
| Burgundy Utama | `#800020` |
| Deep Burgundy | `#4A001F` |
| Burgundy Soft | `#A63D57` |
| Background | `#F8F4F5` |
| Card | `#FFFFFF` |
| Text Utama | `#2D1820` |
| Text Sekunder | `#8C7880` |
| Success | `#3D8063` |
| Danger | `#C0394B` |

## Teknologi yang Digunakan

- **React Native** `0.88.2`
- **Expo** `~58.1.3`
- **React** `19.3.0`
- **@react-native-async-storage/async-storage** `2.2.0`
- **expo-status-bar** `~58.0.6`

## Cara Menjalankan Proyek

1. **Clone repository**
   ```bash
   git clone https://github.com/adimhsd/react-native-todoapp.git
   cd react-native-todoapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Jalankan server Expo**
   ```bash
   npx expo start
   ```
   - Tekan `a` untuk membuka di emulator Android, atau scan QR code menggunakan aplikasi **Expo Go** di perangkat Android/iOS.
   - Bisa juga menggunakan perintah langsung:
     ```bash
     npm run android
     npm run ios
     npm run web
     ```

## Struktur Proyek

```text
TodoApp/
├── App.js          # Komponen utama, logika state, AsyncStorage, dan styling Burgundy Premium
├── index.js        # Entry point Expo
├── app.json        # Konfigurasi aplikasi Expo
├── package.json    # Daftar dependensi dan skrip npm
├── assets/         # Ikon dan aset gambar aplikasi
├── ss-todoapp.jpeg # Screenshot tampilan aplikasi
└── README.md       # Dokumentasi proyek
```
