# Sirkula Android

Wrapper Android native (WebView) untuk aplikasi web Sirkula. Project ini bisa
langsung dibuka di Android Studio dan dijalankan di emulator atau HP fisik.

> Catatan: app ini memuat versi web dari dev server, jadi server Next.js harus
> berjalan. APK debug sudah disertakan di `Sirkula-debug.apk`.

## Menjalankan di Android Studio

1. Jalankan web app dari root project:

   ```powershell
   cd C:\Users\Safaraz\source\repos\sirkula
   npm.cmd run dev
   ```

2. Buka folder `android` ini di Android Studio:
   **File → Open → pilih folder `android`**.
3. Tunggu Gradle sync, pilih emulator **Medium_Phone**, lalu klik **Run**.
4. Gradle otomatis menjalankan `adb reverse tcp:3000 tcp:3000` sebelum install,
   sehingga app memuat `http://127.0.0.1:3000` dari komputer.

Kalau memakai APK di luar Android Studio atau HP fisik via Wi-Fi, lihat bagian
**Alamat server** di bawah.

## Alamat server

Default ada di `gradle.properties`:

```properties
sirkula.appUrl=http://127.0.0.1:3000
```

- **Emulator / HP via USB**: `http://127.0.0.1:3000` dengan bantuan
  `adb reverse tcp:3000 tcp:3000`. Task Gradle `adbReverse` sudah mengurus ini
  otomatis saat tombol **Run** dipakai.
- **HP via Wi-Fi**: ganti dengan IP LAN komputer, misalnya
  `http://192.168.1.24:3000`, lalu rebuild. HP dan komputer harus di Wi-Fi
  yang sama.
- URL juga bisa diubah langsung dari layar **“Server belum tersambung”** di
  app tanpa rebuild. Alamat disimpan di SharedPreferences.

Untuk memasang APK secara manual dan memakai localhost:

```powershell
adb reverse tcp:3000 tcp:3000
adb install -r android\Sirkula-debug.apk
```

## Build APK

Dari folder `android`:

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
.\gradlew.bat :app:assembleDebug
```

Hasil: `app/build/outputs/apk/debug/app-debug.apk`
Salinan cepat: `Sirkula-debug.apk`

Build debug ini sudah ditandatangani dengan debug keystore, jadi bisa langsung
di-install di emulator atau HP untuk pengujian.

## Struktur penting

- `app/src/main/java/com/sirkula/app/MainActivity.java` — WebView, back
  navigation, splash, dan layar pengaturan server.
- `app/src/main/res/layout/activity_main.xml` — splash + WebView + offline
  screen.
- `app/build.gradle.kts` — konfigurasi app dan task `adbReverse`.
- `gradle.properties` — URL default.
- `local.properties` — lokasi Android SDK di mesin ini (jangan di-commit).

## Troubleshooting

- **Layar “Server belum tersambung”**: pastikan `npm run dev` aktif, lalu
  tekan Coba lagi. Kalau memakai APK manual, jalankan
  `adb reverse tcp:3000 tcp:3000` lebih dulu. Untuk HP fisik via Wi-Fi,
  masukkan IP LAN komputer.
- **Firewall Windows**: hanya perlu diatur kalau memakai IP LAN/Wi-Fi. Izinkan
  Node.js pada jaringan privat atau buka port 3000. Mode `adb reverse` tidak
  melewati firewall.
- **Debug WebView**: buka Chrome di komputer → `chrome://inspect` saat app
  berjalan (hanya build debug).
- **Emulator kehabisan RAM**: system image API 37 + Play Store butuh RAM
  besar. Set RAM AVD minimal 4 GB (idealnya 6–8 GB) di **Device Manager**,
  atau pakai HP fisik. Kalau proses WebView tertutup sendiri, cek
  `adb logcat` untuk pesan `lowmemorykiller`.
- **Release APK**: belum ada signing config. Untuk distribusi, buat keystore
  dan konfigurasi `signingConfigs` di `app/build.gradle.kts`.
