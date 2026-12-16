import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db import supabase
from schemas import AssessRequest, ReframeRequest, CheckinRequest
from services.assessment import evaluate_hunger
from services.gemini import generate_cbt_reframing
from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Optional

# Load .env dari root folder (d:\Projects\PauseBite\.env)
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

app = FastAPI(title="PauseBite API", version="1.0.0")

# Izinkan frontend Next.js (lokal & produksi Vercel) mengakses API ini
env_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]
allowed_origins = list(set(env_origins + [
    "https://pausebite.vercel.app",
    "http://localhost:3000",
]))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "gemini_key_loaded": bool(os.getenv("GEMINI_API_KEY")),
        "supabase_configured": bool(os.getenv("SUPABASE_URL") and os.getenv("SUPABASE_KEY")),
    }

@app.post("/api/assess")
def assess_hunger(payload: AssessRequest):
    result = evaluate_hunger(payload)

    # Simpan log awal ke tabel assessments di Supabase
    answers_dict = {
        "q1_sudden": payload.q1_sudden,
        "q2_physical_sign": payload.q2_physical_sign,
        "q3_specific_food": payload.q3_specific_food,
        "q4_stress_trigger": payload.q4_stress_trigger,
        "q5_recently_ate": payload.q5_recently_ate,
    }

    db_res = supabase.table("assessments").insert({
        "session_id": payload.session_id,
        "answers": answers_dict,
        "score": result["score"],
        "category": result["category"],
    }).execute()

    saved_id = db_res.data[0]["id"] if db_res.data else None
    return {"id": saved_id, **result}

@app.post("/api/reframe")
def reframe_emotion(payload: ReframeRequest):
    ai_result, used_fallback = generate_cbt_reframing(
        emotion=payload.emotion,
        trigger_text=payload.trigger_text or "",
        craving_food=payload.craving_food or "",
    )

    db_res = supabase.table("reframing_logs").insert({
        "session_id": payload.session_id,
        "emotion": payload.emotion,
        "trigger_text": payload.trigger_text,
        "craving_food": payload.craving_food,
        "ai_response": ai_result,
        "used_fallback": used_fallback,
    }).execute()

    saved_id = db_res.data[0]["id"] if db_res.data else None
    return {
        "id": saved_id,
        "used_fallback": used_fallback,
        **ai_result,
    }

@app.post("/api/checkin")
def save_checkin(payload: CheckinRequest):
    db_res = supabase.table("checkins").insert({
        "session_id": payload.session_id,
        "craving_before": payload.craving_before,
        "craving_after": payload.craving_after,
        "timer_duration_sec": payload.timer_duration_sec,
        "dopamine_activity": payload.dopamine_activity,
    }).execute()

    saved_id = db_res.data[0]["id"] if db_res.data else None
    reduction = payload.craving_before - payload.craving_after

    if reduction > 0:
        message = f"Keren! Dorongan makanmu turun {reduction} poin setelah jeda. Gelombang craving berhasil kamu lewati."
    elif reduction == 0:
        message = "Terima kasih sudah berani jeda sejenak. Kalau masih ingin makan, coba makan dengan perlahan dan penuh kesadaran ya."
    else:
        message = "Sepertinya tubuhmu memang butuh asupan atau istirahat lebih. Tidak apa-apa, dengarkan tubuhmu tanpa rasa bersalah."

    return {
        "id": saved_id,
        "craving_before": payload.craving_before,
        "craving_after": payload.craving_after,
        "craving_reduction": reduction,
        "message": message,
    }


def _to_time_period_wib(iso_timestamp: str) -> str:
    """Konversi timestamp UTC dari Supabase ke WIB (UTC+7) lalu kelompokkan jam rawan."""
    dt_utc = datetime.fromisoformat(iso_timestamp.replace("Z", "+00:00"))
    dt_wib = dt_utc.astimezone(timezone(timedelta(hours=7)))
    hour = dt_wib.hour

    if 5 <= hour < 11:
        return "Pagi (05–11)"
    elif 11 <= hour < 15:
        return "Siang (11–15)"
    elif 15 <= hour < 19:
        return "Sore (15–19)"
    else:
        return "Malam / Larut Malam (19–05)"


@app.get("/api/analytics")
def get_analytics(session_id: Optional[str] = None):
    assess_q = supabase.table("assessments").select("category, created_at")
    reframe_q = supabase.table("reframing_logs").select("emotion, created_at")
    checkin_q = supabase.table("checkins").select("craving_before, craving_after, created_at")

    if session_id:
        assess_q = assess_q.eq("session_id", session_id)
        reframe_q = reframe_q.eq("session_id", session_id)
        checkin_q = checkin_q.eq("session_id", session_id)

    assessments = assess_q.execute().data or []
    reframes = reframe_q.execute().data or []
    checkins = checkin_q.execute().data or []

    # 1. Distribusi emosi pemicu
    emotion_counts = Counter(row["emotion"] for row in reframes if row.get("emotion"))
    emotion_distribution = [
        {"emotion": emotion, "count": count}
        for emotion, count in emotion_counts.most_common()
    ]

    # 2. Jam rawan (Peak Hours dalam WIB) dari seluruh aktivitas reframing & assessment emosional
    period_counts = Counter()
    for row in reframes:
        if row.get("created_at"):
            period_counts[_to_time_period_wib(row["created_at"])] += 1

    all_periods = ["Pagi (05–11)", "Siang (11–15)", "Sore (15–19)", "Malam / Larut Malam (19–05)"]
    peak_hours = [{"period": p, "count": period_counts.get(p, 0)} for p in all_periods]

    # 3. Rata-rata penurunan tingkat craving
    if checkins:
        avg_before = round(sum(c["craving_before"] for c in checkins) / len(checkins), 2)
        avg_after = round(sum(c["craving_after"] for c in checkins) / len(checkins), 2)
        avg_reduction = round(avg_before - avg_after, 2)
        reduction_percent = round((avg_reduction / avg_before) * 100, 1) if avg_before > 0 else 0
    else:
        avg_before = avg_after = avg_reduction = reduction_percent = 0

    return {
        "total_assessments": len(assessments),
        "total_reframes": len(reframes),
        "total_checkins": len(checkins),
        "emotion_distribution": emotion_distribution,
        "peak_hours": peak_hours,
        "craving_stats": {
            "avg_before": avg_before,
            "avg_after": avg_after,
            "avg_reduction": avg_reduction,
            "reduction_percent": reduction_percent,
        },
    }

