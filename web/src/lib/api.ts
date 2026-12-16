const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type AnswerValue = "ya" | "ragu" | "tidak";

export interface AssessPayload {
  session_id: string;
  q1_sudden: AnswerValue;
  q2_physical_sign: AnswerValue;
  q3_specific_food: AnswerValue;
  q4_stress_trigger: AnswerValue;
  q5_recently_ate: AnswerValue;
}

export interface AssessResponse {
  id: string | null;
  score: number;
  category: "physical" | "mixed" | "emotional";
  title: string;
  recommendation: string;
  next_action: string;
}

export interface ReframePayload {
  session_id: string;
  emotion: string;
  trigger_text?: string;
  craving_food?: string;
}

export interface ReframeResponse {
  id: string | null;
  used_fallback: boolean;
  validasi: string;
  reframing: string;
  pertanyaan_cbt: string;
}

export interface CheckinPayload {
  session_id: string;
  craving_before: number;
  craving_after: number;
  timer_duration_sec: number;
  dopamine_activity?: string;
}

export interface CheckinResponse {
  id: string | null;
  craving_before: number;
  craving_after: number;
  craving_reduction: number;
  message: string;
}

export interface AnalyticsResponse {
  total_assessments: number;
  total_reframes: number;
  total_checkins: number;
  emotion_distribution: { emotion: string; count: number }[];
  peak_hours: { period: string; count: number }[];
  craving_stats: {
    avg_before: number;
    avg_after: number;
    avg_reduction: number;
    reduction_percent: number;
  };
}

export async function postAssess(payload: AssessPayload): Promise<AssessResponse> {
  const res = await fetch(`${API_URL}/api/assess`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Gagal mengirim hasil Cek Lapar");
  return res.json();
}

export async function postReframe(payload: ReframePayload): Promise<ReframeResponse> {
  const res = await fetch(`${API_URL}/api/reframe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Gagal memproses Cognitive Reframing");
  return res.json();
}

export async function postCheckin(payload: CheckinPayload): Promise<CheckinResponse> {
  const res = await fetch(`${API_URL}/api/checkin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Gagal menyimpan evaluasi check-in");
  return res.json();
}

export async function getAnalytics(sessionId?: string): Promise<AnalyticsResponse> {
  const query = sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : "";
  const res = await fetch(`${API_URL}/api/analytics${query}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Gagal mengambil data analitik");
  return res.json();
}