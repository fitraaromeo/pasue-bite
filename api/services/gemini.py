import os
import random
import re
from google import genai
from google.genai import types

SYSTEM_INSTRUCTION = """Kamu adalah teman refleksi berbasis Cognitive Behavioral Therapy (CBT) dan Mindful Eating dalam aplikasi PauseBite. Tugasmu membantu mahasiswa/dewasa awal yang sedang merasakan dorongan makan emosional (stress eating).

Aturan ketat:
1. Gunakan bahasa Indonesia yang hangat, akrab, natural seperti teman yang peka, dan SELALU gunakan sapaan "kamu" (JANGAN pakai "Anda").
2. DILARANG memberikan diagnosis medis/klinis, rencana diet ketat, atau menghitung kalori.
3. HINDARI kalimat klise/template yang kaku. Jangan selalu mengawali dengan "Wajar sekali merasa...", jangan selalu memakai pola "memberi kenyamanan sesaat tapi tidak menyelesaikan...", dan jangan selalu bertanya "Apa satu langkah kecil...". Variasikan pilihan kata agar terasa manusiawi dan benar-benar menyambung dengan cerita spesifik pengguna.
4. Jawab dalam 3 bagian singkat (total sekitar 60–95 kata) dengan format persis:
   - [Validasi]: 1 kalimat yang menangkap inti perasaan/situasi spesifik pengguna secara hangat.
   - [Reframing]: 1–2 kalimat yang mengajak melihat dorongan makan dari sudut pandang CBT yang diminta, tanpa menggurui.
   - [Pertanyaan CBT]: 1 pertanyaan reflektif yang segar, spesifik ke cerita pengguna, dan membantu mengalihkan fokus.
5. Jika pengguna menyebutkan keinginan menyakiti diri sendiri atau gangguan makan berat, arahkan dengan lembut untuk menghubungi psikolog atau layanan konseling profesional."""

CBT_ANGLES = [
    "Kebutuhan di Balik Craving: bantu pengguna melihat kebutuhan emosional asli di balik keinginan makan tersebut (misalnya butuh istirahat, rasa aman, atau jeda dari tekanan).",
    "Self-Compassion: ajak pengguna bersikap lembut pada diri sendiri saat sedang berat, bahwa yang dibutuhkan tubuh dan pikiran sekarang adalah perawatan yang menenangkan, bukan sekadar pelarian cepat.",
    "Lingkaran Kendali: bantu pengguna membedakan beban yang belum bisa diselesaikan detik ini dengan ketenangan yang bisa ia pilih untuk dirinya sekarang.",
    "Perspektif Sahabat (Decentering): bantu pengguna mundur selangkah dan melihat situasinya dengan jernih, seolah sedang memahami beban seorang sahabat baik.",
    "Mengamati Gelombang Dorongan (Urge Surfing): ajak pengguna menyadari bahwa dorongan makan ini hanyalah sinyal sementara dari otak yang sedang lelah, bukan perintah yang wajib langsung dituruti.",
]

FALLBACK_TEMPLATES = {
    "Stres Tugas/Kerja": {
        "validasi": "Wajar banget merasa kewalahan saat tumpukan tugas atau pekerjaan sedang menekan seperti ini.",
        "reframing": "Makan makanan favorit memang memberi rasa lega sesaat, tetapi tekanan tugasnya tetap menunggu setelah suapan terakhir.",
        "pertanyaan_cbt": "Apa satu langkah kecil berdurasi 5 menit yang bisa kamu lakukan sekarang agar beban terasa sedikit lebih ringan?",
    },
    "Cemas": {
        "validasi": "Rasa cemas yang kamu rasakan saat ini benar-benar nyata dan sangat menguras energi.",
        "reframing": "Otakmu sedang mencari rasa aman cepat lewat makanan, padahal menenangkan sistem saraf lewat napas jauh lebih efektif meredakan cemas.",
        "pertanyaan_cbt": "Dari hal yang kamu khawatirkan sekarang, bagian mana yang sebenarnya masih bisa kamu kendalikan hari ini?",
    },
    "Lelah Mental": {
        "validasi": "Kelelahan mental setelah terus berpikir dan beraktivitas itu sangat wajar membuatmu ingin mencari pelarian cepat.",
        "reframing": "Yang sebenarnya tubuh dan pikiranmu butuhkan saat ini adalah istirahat sejenak, bukan sekadar asupan dopamin instan dari makanan.",
        "pertanyaan_cbt": "Kalau kamu memberi dirimu izin jeda 5 menit tanpa layar sekarang, aktivitas ringan apa yang paling menenangkanmu?",
    },
    "Bosan": {
        "validasi": "Merasa bosan dan kurang stimulasi memang sering memicu pikiran untuk mencari camilan.",
        "reframing": "Rasa ingin makan saat bosan biasanya bukan karena perut lapar, melainkan otak yang sedang mencari variasi aktivitas.",
        "pertanyaan_cbt": "Aktivitas singkat apa (selain makan) yang bisa bikin pikiranmu segar kembali dalam 3 menit ke depan?",
    },
    "Kesal/Marah": {
        "validasi": "Wajar sekali kamu merasa kesal atau marah saat sesuatu berjalan tidak sesuai harapan.",
        "reframing": "Mengunyah makanan mungkin mengalihkan emosi sesaat, tetapi perasaan kesalnya akan tetap ada sebelum kamu meluapkannya dengan sehat.",
        "pertanyaan_cbt": "Bagaimana jika kamu menuliskan kekesalanmu dalam 2 kalimat di catatan sebelum memutuskan mau makan atau tidak?",
    },
}


def _clean(text: str) -> str:
    return re.sub(r"^[\s\*\-:]+|[\s\*]+$", "", text).strip()


def _parse_cbt_response(text: str) -> dict | None:
    """Memecah teks berformat [Validasi], [Reframing], [Pertanyaan CBT] menjadi dict."""
    val = re.search(r"\[Validasi\]\s*:?\s*(.+?)(?=\[Reframing\]|$)", text, re.S | re.I)
    ref = re.search(r"\[Reframing\]\s*:?\s*(.+?)(?=\[Pertanyaan CBT\]|$)", text, re.S | re.I)
    cbt = re.search(r"\[Pertanyaan CBT\]\s*:?\s*(.+)$", text, re.S | re.I)

    if val and ref and cbt:
        return {
            "validasi": _clean(val.group(1)),
            "reframing": _clean(ref.group(1)),
            "pertanyaan_cbt": _clean(cbt.group(1)),
        }
    return None


def generate_cbt_reframing(emotion: str, trigger_text: str = "", craving_food: str = "") -> tuple[dict, bool]:
    """
    Mengembalikan tuple: (hasil_dict, used_fallback).
    Jika Gemini API gagal atau timeout, otomatis pakai template lokal.
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return FALLBACK_TEMPLATES.get(emotion, FALLBACK_TEMPLATES["Stres Tugas/Kerja"]), True

    selected_angle = random.choice(CBT_ANGLES)
    user_prompt = (
        f"Emosi saat ini: {emotion}\n"
        f"Pemicu/cerita singkat: {trigger_text or '(tidak disebutkan)'}\n"
        f"Makanan yang sedang diidamkan: {craving_food or '(tidak disebutkan)'}\n"
        f"Sudut pandang CBT untuk sesi ini: {selected_angle}\n\n"
        "Berikan respons dalam format persis (tanpa markdown tebal):\n"
        "[Validasi]: ...\n"
        "[Reframing]: ...\n"
        "[Pertanyaan CBT]: ..."
    )

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.85,
                max_output_tokens=280,
            ),
        )
        raw_text = (response.text or "").strip()
        parsed = _parse_cbt_response(raw_text)
        if parsed:
            return parsed, False
    except Exception as e:
        print(f"[Gemini Fallback Triggered] {e}")

    return FALLBACK_TEMPLATES.get(emotion, FALLBACK_TEMPLATES["Stres Tugas/Kerja"]), True