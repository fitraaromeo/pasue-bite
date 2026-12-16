"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, HeartHandshake, Lightbulb, HelpCircle } from "lucide-react";
import { postReframe, ReframeResponse } from "@/lib/api";
import { getSessionId } from "@/lib/session";

const EMOTIONS = [
  "Stres Tugas/Kerja",
  "Cemas",
  "Lelah Mental",
  "Bosan",
  "Kesal/Marah",
];

export default function ReframePage() {
  const [emotion, setEmotion] = useState(EMOTIONS[0]);
  const [triggerText, setTriggerText] = useState("");
  const [cravingFood, setCravingFood] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ReframeResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await postReframe({
        session_id: getSessionId(),
        emotion,
        trigger_text: triggerText.trim(),
        craving_food: cravingFood.trim(),
      });
      setResult(res);
    } catch {
      setError("Gagal terhubung ke server. Pastikan backend FastAPI aktif.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">AI Cognitive Reframing</h1>
        <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
          Kenali perasaanmu saat ini dan lihat dorongan makan dari sudut pandang CBT.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Chip Emosi */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            Emosi yang paling terasa sekarang:
          </label>
          <div className="flex flex-wrap gap-2">
            {EMOTIONS.map((item) => {
              const active = emotion === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEmotion(item)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition ${
                    active
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-emerald-400"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cerita Pemicu */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <label className="font-semibold text-stone-600 dark:text-stone-300">
              Apa yang baru saja terjadi? (opsional)
            </label>
            <span className="text-stone-400">{triggerText.length}/250</span>
          </div>
          <textarea
            rows={3}
            maxLength={250}
            value={triggerText}
            onChange={(e) => setTriggerText(e.target.value)}
            placeholder="Misal: Revisi ditolak dosen dan deadline besok pagi..."
            className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* Makanan Craving */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            Makanan/minuman yang sedang diidamkan (opsional):
          </label>
          <input
            type="text"
            maxLength={100}
            value={cravingFood}
            onChange={(e) => setCravingFood(e.target.value)}
            placeholder="Misal: Seblak pedas, martabak, boba manis..."
            className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-4 py-3 text-sm font-semibold text-white transition"
        >
          <Sparkles className="h-4 w-4" />
          <span>{loading ? "Merangkai refleksi CBT..." : "Dapatkan Reframing CBT"}</span>
        </button>
      </form>

      {/* Hasil AI Reframing */}
      {result && (
        <div className="space-y-3 pt-2">
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <HeartHandshake className="h-4 w-4" />
              <span>Validasi</span>
            </div>
            <p className="text-sm leading-relaxed">{result.validasi}</p>
          </div>

          <div className="rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400">
              <Lightbulb className="h-4 w-4" />
              <span>Reframing</span>
            </div>
            <p className="text-sm leading-relaxed">{result.reframing}</p>
          </div>

          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
              <HelpCircle className="h-4 w-4" />
              <span>Pertanyaan CBT</span>
            </div>
            <p className="text-sm leading-relaxed">{result.pertanyaan_cbt}</p>
          </div>

          <Link
            href={`/timer?emotion=${encodeURIComponent(emotion)}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-4 py-3 text-sm font-semibold hover:opacity-90 transition"
          >
            <span>Lanjut ke Timer Jeda 5 Menit</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}