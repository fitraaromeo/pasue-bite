# PRODUCT REQUIREMENTS DOCUMENT (PRD)
**Nama Produk:** PauseBite (Mindful & Cognitive Stress-Eating Intervention Web App)  
**Konteks Akademik:** Tugas Akhir Mata Kuliah Psikologi Kognisi dan Emosi (Konteks Individu)  
**Target Pengguna:** Mahasiswa & Dewasa Awal (18–25 tahun) yang mengalami kecenderungan *stress eating* / *emotional eating*  
**Tujuan Produk:** Memberikan intervensi psikologis berbasis web secara *real-time* untuk memutus siklus makan impulsif akibat stres dengan memadukan pendekatan **Mindful Eating**, **Cognitive Behavioral Therapy (CBT)**, dan **Gemini API (Free Tier)**.

---

## 1. Landasan Psikologi Kognisi & Emosi (Domain Logic)
Setiap fitur dalam produk ini dibangun berdasarkan mekanisme kognitif dan regulasi emosi berikut:

1. **Inhibitory Control & Prefrontal Cortex Activation:**  
   Saat stres, aktivitas amigdala mendominasi dan fungsi kontrol eksekutif (*prefrontal cortex*) menurun. Fitur kuis diagnostik dan *timer* jeda memaksa pengguna beralih dari pemrosesan impulsif/otomatis (*System 1*) ke pemrosesan analitis/sadar (*System 2*).
2. **Urge Surfing:**  
   Dorongan makan emosional (*craving*) bersifat gelombang yang umumnya memuncak lalu mereda dalam 3–5 menit apabila tidak langsung dituruti.
3. **Cognitive Reappraisal:**  
   Mengubah penilaian kognitif terhadap pemicu stres (misalnya tenggat tugas atau kecemasan) menurunkan intensitas emosi negatif sehingga kebutuhan akan kompensasi dopamin dari makanan berkurang.
4. **Metakognisi & Self-Monitoring:**  
   Mencatat pola hubungan antara pemicu emosi, waktu kejadian, dan jenis makanan meningkatkan kesadaran diri atas kebiasaan otomatis (*habit loop*).

---

## 2. Arsitektur Teknis & Strategi Gemini API (Free Tier)
Untuk memastikan biaya operasional tetap nol rupiah, keamanan klinis terjaga, dan aplikasi tetap berjalan andal saat demo/presentasi, sistem menggunakan arsitektur **Hybrid (Rule-Based + On-Demand Gemini Free Tier)**:

* **Frontend (`web/`):** Next.js (App Router, TypeScript) + Tailwind CSS v4 + `lucide-react` (desain minimalis, menenangkan, mendukung *Dark/Light Mode*, dan *mobile-first*, di-deploy di Vercel: `https://pausebite.vercel.app`).
* **Backend (`api/`):** Python FastAPI (di-deploy secara *serverless* di Vercel: `https://pausebite-api-two.vercel.app`).
* **Database:** Supabase (PostgreSQL Free Tier) dengan 3 tabel (`assessments`, `reframing_logs`, `checkins`) serta *Row Level Security (RLS)* aktif; mendukung *Guest Mode* via `session_id` di `localStorage` agar pengguna dapat mencoba tanpa wajib mendaftar.
* **Penyedia LLM (Free Tier):**
  * **Primary Model:** `gemini-3.5-flash-lite` via Google AI Studio (`GEMINI_API_KEY`, SDK `google-genai`) karena latensi cepat (~1 detik), kuota Free Tier memadai, dan kemampuan bahasa Indonesia yang alami.
  * **Fallback (Pengaman):** Apabila kuota *rate limit* tercapai atau koneksi terputus saat demo, sistem otomatis beralih ke *template* CBT *rule-based* lokal tanpa menampilkan pesan *error* kepada pengguna.
* **Strategi Optimasi Token:**
  * Pemanggilan Gemini API bersifat *on-demand* (hanya aktif pada fitur *AI Cognitive Reframing*).
  * Pembatasan input pengguna maksimal **250 karakter**.
  * Pembatasan output (`maxOutputTokens`) maksimal **220 token** (3–4 kalimat padat dan empatik).

---

## 3. Spesifikasi Fitur Utama (*Functional Requirements*)

### Fitur 1: Cek Lapar — *Hunger vs. Emotion Assessment* (Rule-Based)
* **Deskripsi:** Kuis diagnostik singkat (5 pertanyaan) untuk membedakan lapar fisik (*physical hunger*) dan lapar emosional (*emotional hunger*).
* **Logika Skoring:**
  Pengguna menjawab 5 pertanyaan dengan skala pilihan (Ya / Ragu / Tidak):
  1. *Apakah rasa lapar ini muncul secara tiba-tiba dalam beberapa menit terakhir?* (`Ya` = +2 poin emosi)
  2. *Apakah perutmu memberikan tanda fisik seperti keroncongan atau lemas?* (`Tidak` = +2 poin emosi)
  3. *Apakah kamu menginginkan makanan spesifik (misal: manis, pedas, berlemak) dan sulit diganti makanan lain?* (`Ya` = +2 poin emosi)
  4. *Apakah baru saja terjadi sesuatu yang membuatmu stres, lelah, cemas, atau kesal?* (`Ya` = +2 poin emosi)
  5. *Apakah kamu merasa ingin makan meskipun baru makan dalam 1–2 jam terakhir?* (`Ya` = +2 poin emosi)
* **Output Sistem:**
  * **Skor 0–3 (*Lapar Fisik*):** Rekomendasi makan dengan prinsip *Mindful Eating* (makan perlahan tanpa distraksi layar).
  * **Skor 4–6 (*Lapar Campuran / Transisi*):** Saran minum segelas air putih dan menunggu 3 menit.
  * **Skor 7–10 (*Lapar Emosional / Stress Eating*):** Mengarahkan pengguna ke **Fitur 2 (AI Cognitive Reframing)** dan **Fitur 3 (Timer Jeda 5 Menit)**.

### Fitur 2: AI Cognitive Reframing & Socratic Guide (Gemini API)
* **Deskripsi:** Intervensi kognitif berbasis teks singkat menggunakan Gemini API yang dikondisikan dengan prinsip CBT dan *Mindful Eating*.
* **Input Pengguna:**
  1. Pilihan label emosi (*chip button*): `Stres Tugas/Kerja`, `Cemas`, `Lelah Mental`, `Bosan`, `Kesal/Marah`.
  2. Cerita singkat pemicu (opsional, maksimal 250 karakter, misal: *"Revisi ditolak dosen dan deadline besok"*).
  3. Makanan yang sedang diidamkan (*craving*, misal: *"Seblak pedas / minuman manis"*).
* **Output AI (Terstruktur dalam 3 bagian singkat):**
  1. **`[Validasi]` (1 kalimat):** Mengakui dan memvalidasi perasaan pengguna tanpa menghakimi.
  2. **`[Reframing]` (1–2 kalimat):** Membantu pengguna menyadari bahwa makanan tidak menyelesaikan akar pemicu stresnya.
  3. **`[Pertanyaan CBT]` (1 kalimat):** Pertanyaan reflektif singkat untuk memicu kesadaran diri atau mengalihkan fokus.

### Fitur 3: Timer Jeda 5 Menit — *Urge Surfing & Box Breathing* (Interactive UI)
* **Deskripsi:** Layar intervensi visual untuk membantu pengguna melewati puncak gelombang *craving*.
* **Komponen UI:**
  * *Countdown timer* 5 menit (dengan opsi 3 menit untuk demo cepat).
  * Animasi lingkaran pernapasan ritmis (*Box Breathing*: Tarik napas 4 detik – Tahan 4 detik – Hembuskan 4 detik – Tahan 4 detik).
  * Kartu rekomendasi **Tukar Dopamin** (aktivitas pengganti 3 menit sesuai emosi yang dipilih, misal: *cuci muka dengan air dingin*, *peregangan bahu 2 menit*, atau *menulis brain-dump 1 menit*).
* **Post-Timer Check-in:** Setelah waktu selesai, muncul pertanyaan evaluasi: *"Sekarang, dari skala 1–5, seberapa kuat keinginan makanmu dibandingkan 5 menit lalu?"* (Data penurunan skor digunakan sebagai metrik efektivitas pada laporan/poster).

### Fitur 4: Peta Pemicu & Pola Emosi — *Emotion-Food Analytics* (Database Aggregation)
* **Deskripsi:** Dashboard visual sederhana yang merangkum riwayat sesi pengguna.
* **Komponen:**
  * Grafik distribusi emosi pemicu *stress eating*.
  * Waktu rawan (*peak hours*, misal pagi, siang, sore, atau larut malam).
  * Rata-rata penurunan tingkat *craving* sebelum dan sesudah menggunakan *Timer Jeda*.

---

## 4. Konfigurasi Gemini API & Guardrails

### Environment Variable (`.env` di root untuk Backend & `web/.env.local` untuk Frontend)
```env
# Root .env (Backend FastAPI)
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_KEY=sb_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
ALLOWED_ORIGINS=https://pausebite.vercel.app,http://localhost:3000
```
```env
# web/.env.local (Frontend Next.js)
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### System Instruction (`system_instruction`)
```text
Kamu adalah asisten psikologi berbasis prinsip Cognitive Behavioral Therapy (CBT) dan Mindful Eating dalam aplikasi PauseBite. Tugasmu membantu pengguna yang mengalami dorongan stress eating (makan emosional).

Aturan ketat:
1. Gunakan bahasa Indonesia yang hangat, empatik, suportif, dan tidak menghakimi.
2. DILARANG memberikan diagnosis medis/klinis, rencana diet ketat, atau menghitung kalori.
3. Jawab maksimal dalam 3 bagian singkat (total maksimal 80 kata):
   - [Validasi]: Validasi emosi pengguna dalam 1 kalimat.
   - [Reframing]: Bantu pengguna menyadari bahwa makanan tidak menyelesaikan akar stresnya dalam 1-2 kalimat.
   - [Pertanyaan CBT]: Berikan 1 pertanyaan reflektif singkat untuk mengalihkan fokus atau menenangkan pikiran.
4. Jika pengguna menyebutkan keinginan menyakiti diri sendiri atau gangguan makan berat, arahkan dengan lembut untuk menghubungi psikolog atau layanan konseling profesional.
```

### Parameter API Request
* **Model / Endpoint:** `gemini-3.5-flash-lite` (`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent` via SDK `google-genai`)
* **Temperature:** `0.6` (seimbang antara empatik dan konsisten mengikuti format)
* **Max Output Tokens:** `220`

---

## 5. Struktur API Endpoint Backend

| Endpoint | Method | Fungsi | Sumber Proses |
| :--- | :--- | :--- | :--- |
| `/health` | `GET` | Memeriksa status server, ketersediaan `GEMINI_API_KEY`, dan konfigurasi Supabase. | Health Check |
| `/api/assess` | `POST` | Menghitung skor *Cek Lapar* (fisik vs. emosional) dan menyimpan log awal. | Rule-based logic |
| `/api/reframe` | `POST` | Mengirim emosi + konteks ke Gemini API (`gemini-3.5-flash-lite`) dengan fallback lokal. | Gemini API + Fallback |
| `/api/checkin` | `POST` | Menyimpan hasil evaluasi pasca-timer (skor *craving* awal vs. akhir). | Database |
| `/api/analytics` | `GET` | Mengambil ringkasan pola pemicu, jam rawan (WIB), dan rata-rata penurunan *craving*. | Database Query |

---

## 6. Alur Pengguna (*User Journey*) untuk Bagan Poster Ilmiah
1. **Trigger:** Pengguna merasakan dorongan makan impulsif saat stres $\rightarrow$ Membuka web **PauseBite**.
2. **Assessment (Cek Lapar):** Menjawab 5 pertanyaan diagnostik $\rightarrow$ Sistem mendeteksi *Lapar Emosional*.
3. **Cognitive Intervention (AI Reframing):** Pengguna memilih emosi & pemicu $\rightarrow$ Gemini API memberikan validasi dan *cognitive reappraisal* berbasis CBT.
4. **Behavioral Intervention (Urge Surfing):** Pengguna menjalani *Timer Jeda 5 Menit* dengan panduan *box breathing* dan aktivitas *Tukar Dopamin*.
5. **Evaluation & Insight:** Pengguna menilai ulang intensitas *craving* $\rightarrow$ Sistem mencatat penurunan dorongan dan memperbarui *Peta Pemicu*.

---

## 7. Kebutuhan Non-Fungsional (*Non-Functional Requirements*)
* **Privasi & Keamanan:** API Key disimpan di sisi server (`.env`) dan tidak pernah diekspos ke klien/browser. Pengguna dapat memakai aplikasi dalam *Guest Mode* tanpa wajib registrasi.
* **Responsivitas:** Tampilan dioptimalkan untuk perangkat *mobile* (360px–430px) agar mudah diuji coba langsung oleh dosen dan audiens melalui pemindaian QR Code pada poster ilmiah.
* **Keandalan (*Graceful Degradation*):** Aplikasi tetap berfungsi normal menggunakan respons CBT lokal apabila koneksi ke Gemini API terganggu atau batas kuota tercapai.