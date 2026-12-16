# PauseBite 🧠🍽️

**Mindful & Cognitive Stress-Eating Intervention Web App**

**PauseBite** adalah aplikasi web intervensi psikologis berbasis bukti (*evidence-based*) yang dirancang untuk membantu mahasiswa dan dewasa awal mengenali serta memutus siklus *stress eating* (makan emosional) secara *real-time*.

Proyek ini dikembangkan sebagai luaran Tugas Akhir mata kuliah **Psikologi Kognisi dan Emosi**, memadukan prinsip **Cognitive Behavioral Therapy (CBT)**, **Mindful Eating**, dan **Generative AI (Gemini 3.5 Flash-Lite Free Tier)**.

🌐 **Live Demo:** https://pausebite.vercel.app  
⚙️ **API Health:** https://pausebite-api-two.vercel.app/health

---

## 🎯 Latar Belakang & Rumusan Masalah

Pada kondisi tekanan akademik atau stres sehari-hari, individu sering mengalami dorongan makan impulsif (*emotional eating*) meskipun tubuh tidak sedang membutuhkan energi secara fisiologis. **PauseBite** hadir sebagai "rem kognitif" digital untuk memberikan jeda sadar sebelum perilaku makan impulsif terjadi.

---

## 🧠 Landasan Teori Psikologi & Pemetaan Fitur

Setiap modul dan fitur dalam **PauseBite** dibangun berdasarkan mekanisme **Psikologi Kognisi dan Emosi** serta didukung oleh literatur empiris (2017–2020):

| Fitur Utama | Mekanisme Teknis | Teori Psikologi Kognisi & Emosi | Dasar Empiris (Jurnal) |
| :--- | :--- | :--- | :--- |
| **1. Cek Lapar** (*Hunger vs. Emotion Quiz*) | Kuis diagnostik 5 pertanyaan dengan sistem skoring *rule-based* untuk membedakan lapar fisik vs. lapar emosional. | **Dual-Process Theory** (mengalihkan pemrosesan otomatis *System 1* ke analitis *System 2*), **Interoceptive Awareness**, & **Metakognisi**. | Simmons & DeVille (2017); Kakoschke et al. (2017) |
| **2. AI Cognitive Reframing** (*Socratic Guide*) | Input label emosi & pemicu singkat yang direspons oleh **Gemini API** dalam 3 struktur CBT: *Validasi*, *Reframing*, dan *Pertanyaan Reflektif*. | **Cognitive Appraisal Theory** (Lazarus), **Cognitive Reappraisal** (Gross), & **Affect Labeling** (menurunkan reaktivitas amigdala). | Evers et al. (2018); Fitzpatrick et al. (2017) |
| **3. Timer Jeda 5 Menit** (*Urge Surfing & Box Breathing*) | *Countdown* visual 5 menit disertai animasi pernapasan ritmis (4-4-4-4 detik) dan kartu aktivitas alternatif (*Tukar Dopamin*). | **Urge Surfing**, **Inhibitory Control** (*prefrontal cortex*), **Regulasi Parasimpatis (Vagal Tone)**, & **Behavioral Substitution**. | Tapper (2018); Ma et al. (2017) |
| **4. Peta Pemicu & Pola** (*Emotion-Food Analytics*) | Agregasi riwayat sesi (emosi dominan, jam rawan, dan selisih skor *craving* sebelum vs. sesudah intervensi). | **Self-Regulation Theory** (*Self-Monitoring*), **Schema Recognition**, & **Proactive Coping**. | Lattimore (2020); Frayn & Knäuper (2018) |

---

## 🏗️ Arsitektur & Teknologi

Aplikasi menggunakan pendekatan **Hybrid Architecture (Rule-Based + On-Demand Free-Tier LLM)** untuk menjamin biaya operasional nol rupiah, respons cepat, dan keamanan klinis:

* **Frontend (`web/`):** Next.js (App Router, TypeScript) + Tailwind CSS v4 + `lucide-react` (*Mobile-first UI*, mendukung *Light/Dark Mode*).
* **Backend (`api/`):** Python FastAPI (`uvicorn`, `google-genai`, `supabase`).
* **Database:** Supabase (PostgreSQL Free Tier) dengan 3 tabel (`assessments`, `reframing_logs`, `checkins`), *Row Level Security (RLS)* aktif, dan dukungan *Guest Mode* melalui `session_id` di `localStorage`.
* **AI Engine:** Google AI Studio — `gemini-3.5-flash-lite` (Free Tier) dengan *local CBT fallback* apabila terjadi gangguan jaringan atau batas kuota tercapai.
* **Deployment:** Vercel (Frontend Next.js & Backend FastAPI Serverless).

### Strategi Optimasi Token & Guardrails AI
1. **On-Demand Invocation:** LLM hanya dipanggil pada tahap *AI Cognitive Reframing*.
2. **Input & Output Clamping:** Input pemicu dibatasi maksimal `250 karakter` dan `maxOutputTokens` dibatasi `220 token` (~80 kata) agar respons ringkas, empatik, dan hemat kuota.
3. **Psychological Guardrails:** *System instruction* mengunci AI pada pendekatan CBT dan *Mindful Eating*, serta melarang pemberian diagnosis medis atau saran diet/kalori.

---

## 🚀 Panduan Instalasi & Setup Lokal

### 1. Prasyarat
* Node.js v18+ & npm
* Python 3.11+ & pip
* API Key gratis dari **[Google AI Studio](https://aistudio.google.com)**
* Proyek database gratis dari **[Supabase](https://supabase.com)** (dengan tabel `assessments`, `reframing_logs`, dan `checkins`)

### 2. Clone Repositori
```bash
git clone https://github.com/fitraaromeo/pasue-bite.git
cd pasue-bite
```

### 3. Konfigurasi Environment Variable
Buat file `.env` di direktori root untuk backend FastAPI:
```env
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_KEY=sb_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
ALLOWED_ORIGINS=http://localhost:3000
```

Buat file `web/.env.local` untuk frontend Next.js:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 4. Jalankan Backend (`api/`)
```bash
cd api
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
API & Swagger UI dapat diakses di `http://localhost:8000/docs`.

### 5. Jalankan Frontend (`web/`)
Buka terminal baru dari direktori root:
```bash
cd web
npm install
npm run dev
```
Aplikasi dapat diakses melalui `http://localhost:3000`.

---

## 🔌 Dokumentasi API Endpoint

| Endpoint | Method | Deskripsi | Mekanisme |
| :--- | :--- | :--- | :--- |
| `/health` | `GET` | Memeriksa status server, `GEMINI_API_KEY`, dan koneksi Supabase. | *Health Check* |
| `/api/assess` | `POST` | Mengevaluasi skor kuis *Cek Lapar* (0–10) dan menentukan kategori lapar. | *Rule-based scoring* |
| `/api/reframe` | `POST` | Menghasilkan respons CBT (*Validasi, Reframing, Pertanyaan CBT*). | `gemini-3.5-flash-lite` + *Local Fallback* |
| `/api/checkin` | `POST` | Menyimpan skor intensitas *craving* pasca-*Timer Jeda 5 Menit*. | Supabase |
| `/api/analytics` | `GET` | Mengambil statistik emosi dominan, jam rawan (WIB), dan rata-rata penurunan *craving*. | Supabase Query |

---

## 📚 Referensi Ilmiah (APA 7th Edition)

* Evers, C., Dingemans, A., Junghans, A. F., & Boevé, A. (2018). Feeling bad or feeling good, does emotion affect your consumption of food? A meta-analysis of the experimental evidence. *Neuroscience & Biobehavioral Reviews*, *92*, 195–208. https://doi.org/10.1016/j.neubiorev.2018.05.028
* Fitzpatrick, K. K., Darcy, A., & Vierhile, M. (2017). Delivering cognitive behavior therapy to young adults with symptoms of depression and anxiety using a fully automated conversational agent (Woebot): A randomized controlled trial. *JMIR Mental Health*, *4*(2), e19. https://doi.org/10.2196/mental.7785
* Frayn, M., & Knäuper, B. (2018). Emotional eating and weight in adults: A review. *Current Psychology*, *37*(4), 924–933. https://doi.org/10.1007/s12144-017-9577-9
* Kakoschke, N., Kemps, E., & Tiggemann, M. (2017). Approach bias modification training and consumption: A review of the literature. *Addictive Behaviors*, *64*, 21–28. https://doi.org/10.1016/j.addbeh.2016.08.007
* Lattimore, P. (2020). Mindfulness-based emotional eating awareness training: Taking the emotional out of eating. *Eating and Weight Disorders*, *25*(3), 649–657. https://doi.org/10.1007/s40519-019-00667-y
* Ma, X., Yue, Z. Q., Gong, Z. Q., Zhang, H., Duan, N. Y., Shi, Y. T., Wei, G. X., & Li, Y. F. (2017). The effect of diaphragmatic breathing on attention, negative affect and stress in healthy adults. *Frontiers in Psychology*, *8*, 874. https://doi.org/10.3389/fpsyg.2017.00874
* Simmons, W. K., & DeVille, D. C. (2017). Interoceptive contributions to healthy eating and obesity. *Current Opinion in Psychology*, *17*, 106–112. https://doi.org/10.1016/j.copsyc.2017.07.001
* Tapper, K. (2018). Mindfulness and craving: Effects and mechanisms. *Clinical Psychology Review*, *59*, 101–117. https://doi.org/10.1016/j.cpr.2017.11.003

---

## ⚠️ Disclaimer Akademik & Klinis
Aplikasi ini dikembangkan sebagai prototipe edukasi dan intervensi mandiri ringan berbasis psikologi kognitif-perilaku. **PauseBite** bukan pengganti diagnosis, konsultasi, atau terapi klinis profesional untuk gangguan makan (*eating disorders*).