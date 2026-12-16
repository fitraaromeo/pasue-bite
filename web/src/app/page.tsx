import Link from "next/link";
import { ArrowRight, Brain, ClipboardCheck, Timer, BarChart3, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Hero Card */}
      <section className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60 p-5 space-y-4">
        <span className="inline-block rounded-full bg-emerald-100 dark:bg-emerald-900/70 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          Mindful Eating & CBT
        </span>
        <h1 className="text-2xl font-bold leading-snug tracking-tight">
          Lagi ingin makan tiba-tiba? Jeda sejenak yuk.
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
          PauseBite membantumu membedakan lapar fisik dan lapar emosional akibat stres, lalu meredakan dorongan impulsif dalam 5 menit.
        </p>
        <Link
          href="/assess"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition"
        >
          <span>Mulai Cek Lapar (1 Menit)</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Menu Cepat 4 Fitur */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Alur Intervensi PauseBite
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {[
            {
              href: "/assess",
              icon: ClipboardCheck,
              title: "1. Cek Lapar",
              desc: "5 pertanyaan singkat untuk cek lapar fisik vs. emosional.",
            },
            {
              href: "/reframe",
              icon: Brain,
              title: "2. AI Cognitive Reframing",
              desc: "Validasi emosi & refleksi singkat berbasis CBT.",
            },
            {
              href: "/timer",
              icon: Timer,
              title: "3. Timer Jeda 5 Menit",
              desc: "Box Breathing & aktivitas Tukar Dopamin untuk urge surfing.",
            },
            {
              href: "/analytics",
              icon: BarChart3,
              title: "4. Peta Pemicu & Pola Emosi",
              desc: "Lihat pola emosi pemicu, jam rawan, dan penurunan craving.",
            },
          ].map(({ href, icon: Icon, title, desc }) => (
            <Link
              key={href}
              href={href}
              className="flex items-start gap-3 rounded-xl border border-stone-200 dark:border-stone-800 p-3.5 hover:border-emerald-400 dark:hover:border-emerald-700 transition"
            >
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/60 p-2 text-emerald-600 dark:text-emerald-400">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Info Guest Mode */}
      <div className="flex items-center gap-2 rounded-xl bg-stone-100 dark:bg-stone-800/60 px-3.5 py-2.5 text-xs text-stone-600 dark:text-stone-400">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>Mode Tamu aktif otomatis — tidak perlu daftar akun, riwayat tersimpan aman per perangkat.</span>
      </div>
    </div>
  );
}