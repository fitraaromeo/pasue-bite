"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { AnswerValue, AssessResponse, postAssess } from "@/lib/api";
import { getSessionId } from "@/lib/session";

const QUESTIONS = [
  { key: "q1_sudden", text: "Apakah rasa lapar ini muncul secara tiba-tiba dalam beberapa menit terakhir?" },
  { key: "q2_physical_sign", text: "Apakah perutmu memberikan tanda fisik seperti keroncongan atau lemas?" },
  { key: "q3_specific_food", text: "Apakah kamu menginginkan makanan spesifik (manis, pedas, berlemak) dan sulit diganti makanan lain?" },
  { key: "q4_stress_trigger", text: "Apakah baru saja terjadi sesuatu yang membuatmu stres, lelah, cemas, atau kesal?" },
  { key: "q5_recently_ate", text: "Apakah kamu merasa ingin makan meskipun baru makan dalam 1–2 jam terakhir?" },
] as const;

const OPTIONS: { value: AnswerValue; label: string }[] = [
  { value: "ya", label: "Ya" },
  { value: "ragu", label: "Ragu" },
  { value: "tidak", label: "Tidak" },
];

export default function AssessPage() {
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AssessResponse | null>(null);

  const allAnswered = QUESTIONS.every((q) => Boolean(answers[q.key]));

  const handleSubmit = async () => {
    if (!allAnswered) return;
    setLoading(true);
    setError("");
    try {
      const res = await postAssess({
        session_id: getSessionId(),
        q1_sudden: answers.q1_sudden,
        q2_physical_sign: answers.q2_physical_sign,
        q3_specific_food: answers.q3_specific_food,
        q4_stress_trigger: answers.q4_stress_trigger,
        q5_recently_ate: answers.q5_recently_ate,
      });
      setResult(res);
    } catch {
      setError("Gagal terhubung ke server. Pastikan backend FastAPI berjalan di port 8000.");
    } finally {
      setLoading(false);
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setResult(null);
    setError("");
  };

  if (result) {
    const badgeColor =
      result.category === "physical"
        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
        : result.category === "mixed"
        ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300"
        : "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300";

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeColor}`}>
              {result.title}
            </span>
            <span className="text-sm font-bold text-stone-500 dark:text-stone-400">
              Skor Emosi: {result.score}/10
            </span>
          </div>
          <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-200">
            {result.recommendation}
          </p>
        </div>

        <div className="space-y-2.5">
          {result.category === "emotional" && (
            <Link
              href="/reframe"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition"
            >
              <span>Lanjut ke AI Cognitive Reframing</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {result.category === "mixed" && (
            <Link
              href="/timer?duration=180"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition"
            >
              <span>Mulai Timer Jeda 3 Menit</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <Link
            href="/timer"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 dark:border-stone-700 px-4 py-2.5 text-sm font-medium hover:bg-stone-100 dark:hover:bg-stone-800 transition"
          >
            Langsung ke Timer Jeda 5 Menit
          </Link>
          <button
            onClick={resetQuiz}
            className="flex w-full items-center justify-center gap-2 py-2 text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulangi Kuis</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Cek Lapar</h1>
        <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
          Jawab 5 pertanyaan singkat untuk mengetahui apakah ini lapar fisik atau dorongan emosi.
        </p>
      </div>

      <div className="space-y-4">
        {QUESTIONS.map((q, idx) => (
          <div
            key={q.key}
            className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 space-y-3"
          >
            <p className="text-sm font-medium leading-snug">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold mr-1.5">{idx + 1}.</span>
              {q.text}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {OPTIONS.map((opt) => {
                const selected = answers[q.key] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.key]: opt.value }))}
                    className={`rounded-lg py-2 text-xs font-semibold border transition ${
                      selected
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-emerald-400"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={!allAnswered || loading}
        className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 px-4 py-3 text-sm font-semibold text-white transition"
      >
        {loading ? "Menganalisis..." : "Lihat Hasil Cek Lapar"}
      </button>
    </div>
  );
}