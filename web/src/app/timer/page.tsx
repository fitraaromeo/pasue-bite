"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Play, Pause, RotateCcw, CheckCircle2, Sparkles, BarChart3 } from "lucide-react";
import { CheckinResponse, postCheckin } from "@/lib/api";
import { getSessionId } from "@/lib/session";

const DOPAMINE_MAP: Record<string, string[]> = {
  "Stres Tugas/Kerja": [
    "Cuci muka dengan air dingin selama 30 detik",
    "Peregangan bahu & leher 2 menit jauh dari layar",
    "Tulis brain-dump 3 hal yang bikin pusing di kertas",
  ],
  Cemas: [
    "Teknik 5-4-3-2-1: sebutkan 5 benda yang terlihat di sekitarmu",
    "Minum segelas air putih dingin secara perlahan",
    "Dengarkan 1 lagu instrumental/lo-fi sambil memejamkan mata",
  ],
  "Lelah Mental": [
    "Pejamkan mata 2 menit tanpa menyentuh HP",
    "Berdiri dan jalan santai keliling ruangan 3 menit",
    "Basuh wajah atau tempelkan air dingin di pergelangan tangan",
  ],
  Bosan: [
    "Rapikan 1 sudut meja belajar dalam 2 menit",
    "Chat singkat teman atau lihat pemandangan luar jendela",
    "Lakukan 15 kali peregangan ringan sambil berdiri",
  ],
  "Kesal/Marah": [
    "Remas bantal atau lakukan push-up dinding 10 kali",
    "Tulis kekesalanmu 1 menit lalu tutup catatannya",
    "Cuci muka dengan air dingin & tarik napas dalam",
  ],
};

const BREATH_PHASES = [
  { label: "Tarik Napas", hint: "Lewat hidung perlahan...", scale: "scale-110" },
  { label: "Tahan", hint: "Rasakan ketenangan...", scale: "scale-110" },
  { label: "Hembuskan", hint: "Lepaskan perlahan lewat mulut...", scale: "scale-90" },
  { label: "Tahan", hint: "Rilekskan bahumu...", scale: "scale-90" },
];

function TimerContent() {
  const searchParams = useSearchParams();
  const initialDuration = Number(searchParams.get("duration")) === 180 ? 180 : 300;
  const emotionParam = searchParams.get("emotion") || "Stres Tugas/Kerja";

  const [duration, setDuration] = useState(initialDuration);
  const [secondsLeft, setSecondsLeft] = useState(initialDuration);
  const [running, setRunning] = useState(false);
  const [cravingBefore, setCravingBefore] = useState(4);
  const [cravingAfter, setCravingAfter] = useState(2);
  const [selectedActivity, setSelectedActivity] = useState("");
  const [showCheckin, setShowCheckin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkinResult, setCheckinResult] = useState<CheckinResponse | null>(null);

  const activities = DOPAMINE_MAP[emotionParam] || DOPAMINE_MAP["Stres Tugas/Kerja"];

  // Countdown & siklus Box Breathing (4 detik per fase)
  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      setShowCheckin(true);
      return;
    }
    const id = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running, secondsLeft]);

  const elapsed = duration - secondsLeft;
  const breathIndex = Math.floor((elapsed % 16) / 4);
  const breathSec = 4 - (elapsed % 4);
  const currentPhase = running
    ? BREATH_PHASES[breathIndex]
    : { label: "Siap Jeda", hint: "Tekan Mulai untuk Box Breathing 4-4-4-4", scale: "scale-100" };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const changeDuration = (sec: number) => {
    setRunning(false);
    setDuration(sec);
    setSecondsLeft(sec);
    setShowCheckin(false);
    setCheckinResult(null);
  };

  const handleSaveCheckin = async () => {
    setSubmitting(true);
    try {
      const res = await postCheckin({
        session_id: getSessionId(),
        craving_before: cravingBefore,
        craving_after: cravingAfter,
        timer_duration_sec: duration,
        dopamine_activity: selectedActivity || activities[0],
      });
      setCheckinResult(res);
    } finally {
      setSubmitting(false);
    }
  };

  if (checkinResult) {
    return (
      <div className="space-y-5">
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-5 text-center space-y-3">
          <CheckCircle2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <h2 className="text-lg font-bold">Evaluasi Tersimpan!</h2>
          <p className="text-sm text-stone-700 dark:text-stone-200 leading-relaxed">
            {checkinResult.message}
          </p>
          <div className="flex justify-center gap-4 pt-2 text-xs">
            <div className="rounded-lg bg-white dark:bg-stone-900 px-3 py-2 border border-stone-200 dark:border-stone-800">
              <div className="text-stone-400">Sebelum</div>
              <div className="text-base font-bold">{checkinResult.craving_before}/5</div>
            </div>
            <div className="rounded-lg bg-white dark:bg-stone-900 px-3 py-2 border border-stone-200 dark:border-stone-800">
              <div className="text-stone-400">Sesudah</div>
              <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                {checkinResult.craving_after}/5
              </div>
            </div>
          </div>
        </div>

        <Link
          href="/analytics"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition"
        >
          <BarChart3 className="h-4 w-4" />
          <span>Lihat Peta Pemicu & Pola Emosi</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Timer Jeda</h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">Urge Surfing & Box Breathing</p>
        </div>
        {/* Pilihan 5 Menit vs 3 Menit (Demo) */}
        <div className="flex rounded-lg border border-stone-200 dark:border-stone-700 p-0.5 text-xs">
          <button
            onClick={() => changeDuration(300)}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              duration === 300 ? "bg-emerald-600 text-white" : "text-stone-500"
            }`}
          >
            5 mnt
          </button>
          <button
            onClick={() => changeDuration(180)}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              duration === 180 ? "bg-emerald-600 text-white" : "text-stone-500"
            }`}
          >
            3 mnt
          </button>
        </div>
      </div>

      {/* Skala Craving Awal */}
      {!showCheckin && (
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-3.5 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-stone-600 dark:text-stone-300">
              Seberapa kuat dorongan makanmu saat ini?
            </span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{cravingBefore}/5</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setCravingBefore(n)}
                className={`rounded-lg py-1.5 text-xs font-bold border transition ${
                  cravingBefore === n
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : "border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lingkaran Box Breathing */}
      {!showCheckin && (
        <div className="flex flex-col items-center justify-center py-4 space-y-4">
          <div
            className={`flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/50 transition-transform duration-1000 ease-in-out ${currentPhase.scale}`}
          >
            <span className="text-3xl font-bold tabular-nums tracking-tight">
              {minutes}:{seconds}
            </span>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 mt-1">
              {currentPhase.label} {running ? `(${breathSec}d)` : ""}
            </span>
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 text-center">{currentPhase.hint}</p>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setRunning((r) => !r)}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{running ? "Jeda" : "Mulai"}</span>
            </button>
            <button
              onClick={() => changeDuration(duration)}
              className="rounded-xl border border-stone-300 dark:border-stone-700 p-2.5 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={() => {
              setRunning(false);
              setShowCheckin(true);
            }}
            className="text-xs text-emerald-600 dark:text-emerald-400 underline underline-offset-2"
          >
            Sudah merasa lebih tenang? Lanjut ke evaluasi check-in
          </button>
        </div>
      )}

      {/* Kartu Tukar Dopamin */}
      {!showCheckin && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Tukar Dopamin (pilih aktivitas 3 menit):</span>
          </div>
          <div className="space-y-2">
            {activities.map((act) => {
              const chosen = selectedActivity === act;
              return (
                <button
                  key={act}
                  onClick={() => setSelectedActivity(act)}
                  className={`w-full text-left rounded-xl border p-3 text-xs transition ${
                    chosen
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 font-medium"
                      : "border-stone-200 dark:border-stone-800 hover:border-emerald-300"
                  }`}
                >
                  {act}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Post-Timer Check-in */}
      {showCheckin && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/30 p-5 space-y-4">
          <h2 className="text-base font-bold">Post-Timer Check-in</h2>
          <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
            Sekarang, dari skala 1–5, seberapa kuat keinginan makanmu dibandingkan sebelum jeda?
          </p>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setCravingAfter(n)}
                className={`rounded-lg py-2.5 text-sm font-bold border transition ${
                  cravingAfter === n
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <button
            onClick={handleSaveCheckin}
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-4 py-3 text-sm font-semibold text-white transition"
          >
            {submitting ? "Menyimpan..." : "Simpan Evaluasi"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function TimerPage() {
  return (
    <Suspense fallback={<div className="text-xs text-stone-500">Memuat timer...</div>}>
      <TimerContent />
    </Suspense>
  );
}