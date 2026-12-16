from typing import Literal, Optional
from pydantic import BaseModel, Field

AnswerValue = Literal["ya", "ragu", "tidak"]

class AssessRequest(BaseModel):
    session_id: str = Field(..., min_length=1)
    q1_sudden: AnswerValue       # Muncul tiba-tiba? (ya = +2)
    q2_physical_sign: AnswerValue # Perut keroncongan/lemas? (tidak = +2)
    q3_specific_food: AnswerValue # Pengen makanan spesifik? (ya = +2)
    q4_stress_trigger: AnswerValue # Baru mengalami stres/cemas/kesal? (ya = +2)
    q5_recently_ate: AnswerValue  # Baru makan 1-2 jam lalu? (ya = +2)

EmotionType = Literal[
    "Stres Tugas/Kerja",
    "Cemas",
    "Lelah Mental",
    "Bosan",
    "Kesal/Marah",
]

class ReframeRequest(BaseModel):
    session_id: str = Field(..., min_length=1)
    emotion: EmotionType
    trigger_text: Optional[str] = Field(default="", max_length=250)
    craving_food: Optional[str] = Field(default="", max_length=100)

class CheckinRequest(BaseModel):
    session_id: str = Field(..., min_length=1)
    craving_before: int = Field(..., ge=1, le=5)
    craving_after: int = Field(..., ge=1, le=5)
    timer_duration_sec: int = Field(default=300, ge=60, le=900)
    dopamine_activity: Optional[str] = Field(default="", max_length=150)