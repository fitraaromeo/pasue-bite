"use client";

import { useEffect, useState } from "react";
import { TrendingDown, Clock, HeartPulse, RefreshCw } from "lucide-react";
import { AnalyticsResponse, getAnalytics } from "@/lib/api";
import { getSessionId } from "@/lib/session";

export default function AnalyticsPage() {
  const [scope, setScope] = useState<"mine" | "all">("mine");
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async (selectedScope: "mine" | "all") => {
    setLoading(true);
    try {
      const res = await getAnalytics(selectedScope === "mine" ? getSessionId() : undefined);
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(scope);
  }, [scope]);

  const maxEmotion = Math.max(1, ...(data?.emotion_distribution.map((e) => e.count) || [1]));
  const maxPeriod = Math.max(1, ...(data?.peak_hours.map((p) => p.count) || [1]));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Peta Pemicu</h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">Pola emosi & efektivitas jeda</p>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex rounded-lg border border-stone-200 dark:border-stone-700 p-0.5 text-[11px]">
            <button
              onClick={() => setScope("mine")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                scope === "mine" ? "bg-emerald-600 text-white" : "text-stone-500"
              }`}
            >
              Sesi Saya
            </button>
            <button
              onClick={() => setScope("all")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                scope === "all" ? "bg-emerald-600 text-white" : "text-stone-500"
              }`}
            >
              Semua
            </button>
          </div>
          <button
            onClick={() => loadData(scope)}
            aria-label="Muat ulang"
            className="rounded-lg border border-stone-200 dark:border-stone-700 p-1.5 text-stone-500 hover:text-emerald-600"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {loading || !data ? (
        <p className="text-xs text-stone-500 py-8 text-center">Memuat data analitik...</p>
      ) : (
        <>
          {/* Ringkasan 3 Metrik */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-3">
              <div className="text-lg font-bold">{data.total_assessments}</div>
              <div className="text-[11px] text-stone-500">Cek Lapar</div>
            </div>
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-3">
              <div className="text-lg font-bold">{data.total_reframes}</div>
              <div className="text-[11px] text-stone-500">Reframing</div>
            </div>
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-3">
              <div className="text-lg font-bold">{data.total_checkins}</div>
              <div className="text-[11px] text-stone-500">Timer Selesai</div>
            </div>
          </div>

          {/* Efektivitas Penurunan Craving */}
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <TrendingDown className="h-4 w-4" />
                <span>Rata-rata Penurunan Craving</span>
              </div>
              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                {data.craving_stats.reduction_percent > 0
                  ? `-${data.craving_stats.reduction_percent}%`
                  : "0%"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-300 pt-1">
              <span>Sebelum Jeda: <strong>{data.craving_stats.avg_before}/5</strong></span>
              <span>Sesudah Jeda: <strong>{data.craving_stats.avg_after}/5</strong></span>
            </div>
          </div>

          {/* Distribusi Emosi Pemicu */}
          <div className="rounded-2xl border border-stone-200 dark:border-stone-800 p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <HeartPulse className="h-4 w-4 text-rose-500" />
              <span>Distribusi Emosi Pemicu</span>
            </div>
            {data.emotion_distribution.length === 0 ? (
              <p className="text-xs text-stone-400">Belum ada data reframing di sesi ini.</p>
            ) : (
              <div className="space-y-2.5">
                {data.emotion_distribution.map((item) => (
                  <div key={item.emotion} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{item.emotion}</span>
                      <span className="font-semibold">{item.count}x</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${(item.count / maxEmotion) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Jam Rawan (Peak Hours WIB) */}
          <div className="rounded-2xl border border-stone-200 dark:border-stone-800 p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Clock className="h-4 w-4 text-amber-500" />
              <span>Waktu Rawan Stress Eating (WIB)</span>
            </div>
            <div className="space-y-2.5">
              {data.peak_hours.map((item) => (
                <div key={item.period} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{item.period}</span>
                    <span className="font-semibold">{item.count}x</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all"
                      style={{ width: `${(item.count / maxPeriod) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}