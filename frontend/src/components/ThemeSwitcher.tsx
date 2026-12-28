import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Palette } from "lucide-react";
import { THEME_OPTIONS, useTheme } from "../contexts/ThemeContext";

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const current = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Switch color theme"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-all border cursor-pointer"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border)",
          color: "var(--text)"
        }}
      >
        <Palette className="h-4 w-4 text-primary-theme" />
        <span className="hidden sm:inline">{current.label.split(" ")[0]}</span>
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ background: current.swatches[1] }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="theme-surface-elevated absolute right-0 mt-2.5 w-64 rounded-2xl p-2 z-50"
          >
            <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Choose Theme
            </div>
            <div className="flex flex-col gap-1">
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTheme(opt.id);
                      setOpen(false);
                    }}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer"
                    style={{
                      background: active ? "var(--primary-soft)" : "transparent",
                      color: "var(--text)"
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex -space-x-1.5">
                        {opt.swatches.map((color, idx) => (
                          <span
                            key={idx}
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <div>
                        <div className="text-sm font-semibold leading-tight">{opt.label}</div>
                        <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                          {opt.description}
                        </div>
                      </div>
                    </div>
                    {active && <Check className="h-4 w-4 text-primary-theme shrink-0" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
