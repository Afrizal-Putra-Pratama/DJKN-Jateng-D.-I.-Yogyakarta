# Portal Kanwil DJKN Jawa Tengah dan D.I. Yogyakarta

Aplikasi Next.js mandiri untuk dashboard bidang, SIMOCI, SIDAKOM, dan Agenda Kanwil. Tombol Update Data membuka DashboardUP dengan sesi SSO 30 menit.

## Menjalankan portal

1. Jalankan `npm ci`.
2. Salin `.env.example` ke `.env.local` dan isi konfigurasi melalui kanal internal. Jangan simpan rahasia di Git.
3. Jalankan `npm run dev -- -p 3210` di portal dan `npm run dev -- -p 3211` di frontend DashboardUP. Gunakan http://127.0.0.1:3210 untuk menguji SSO.

Untuk hosting gunakan direktori akar dengan runtime Next.js dan konfigurasi lingkungan sebelum build. GitHub Pages tidak menjalankan API login dan laporan.

## Konfigurasi

- Gunakan SESSION_SECRET acak khusus portal, minimal 32 byte. PIN hanya diatur di DashboardUP. Login produksi menggunakan djkn-jateng-diy.vercel.app dan dashboardup-beta.vercel.app.
- Isi REPORT_KEY dan REPORT_* dari satu set konfigurasi terenkripsi yang sama. URL Power BI mentah tidak diterima.
- PORTAL_AGENDA_URL adalah tautan HTTPS yang terlihat pengunjung. PORTAL_SIMOCI_URL dan PORTAL_SIDAKOM_URL opsional.
- Sesi portal berlaku 30 menit. Batas percobaan PIN berlaku per proses server.

PIN hanya membatasi akses melalui portal. Laporan Power BI Publish to web dapat dibuka oleh siapa pun dengan URL aslinya. Gunakan hanya untuk data yang boleh dipublikasikan.
