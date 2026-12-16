"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Brain, ClipboardCheck, Timer, BarChart3, Moon, Sun, Leaf } from "lucide-react";

const NAV_ITEMS = [
  { href: "/assess", label: "Cek Lapar", icon: ClipboardCheck },
  { href: "/reframe", label: "Reframing", icon: Brain },
  { href: "/timer", label: "Timer", icon: Timer },
  { href: "/analytics", label: "Peta Pemicu", icon: BarChart3 },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("pausebite_theme");
    const isDark = saved === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("pausebite_theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 dark:bg-stone-950 dark:text-stone-100 transition-colors">
      <div className="mx-auto flex min-h-screen max-w-md flex-col border-x border-stone-200/70 dark:border-stone-800/70 bg-white dark:bg-stone-900 shadow-sm">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-stone-200/80 dark:border-stone-800 bg-white/90 dark:bg-stone-900/90 backdrop-blur px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
            <Leaf className="h-5 w-5" />
            <span className="tracking-tight">PauseBite</span>
          </Link>
          <button
            onClick={toggleTheme}
            aria-label="Ganti tema"
            className="rounded-full p-2 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800 transition"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        {/* Konten Halaman */}
        <main className="flex-1 px-4 py-5">{children}</main>

        {/* Footer Author */}
        <footer className="px-4 pt-3 pb-24 text-center border-t border-stone-200/70 dark:border-stone-800/70">
          <p className="text-[11px] text-stone-400 dark:text-stone-500">Dikembangkan oleh</p>
          <p className="text-xs font-semibold text-stone-600 dark:text-stone-300 mt-0.5">
            Fryda Erlita Artika Sari
          </p>
          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            NIM 202510230110498
          </p>
        </footer>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-stone-200 dark:border-stone-800 bg-white/95 dark:bg-stone-900/95 backdrop-blur">
          <div className="grid grid-cols-4">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${
                    active
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}