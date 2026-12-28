import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Hourglass, Sparkles } from "lucide-react";

export default function CountdownCard({ eventDateISO }: { eventDateISO?: string }) {
  // Always default to confirmed reunion date in Asia/Kolkata timezone
  const targetStr = eventDateISO || "2027-01-17T00:00:00+05:30";
  const targetMs = new Date(targetStr).getTime();
  const isValidDate = !Number.isNaN(targetMs);

  const calc = () => {
    const diff = Math.max(0, targetMs - Date.now());
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
      reached: diff === 0
    };
  };

  const [timeLeft, setTimeLeft] = useState(calc);

  useEffect(() => {
    if (!isValidDate) return;
    setTimeLeft(calc());
    const id = setInterval(() => setTimeLeft(calc()), 1000);
    return () => clearInterval(id);
  }, [targetStr]);

  return (
    <div className="theme-surface rounded-3xl p-6 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <span
            className="h-9 w-9 rounded-xl flex items-center justify-center"
            style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
          >
            <Hourglass className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-bold text-lg leading-tight">Reunion Countdown</h3>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              17 January 2027 • IST (Asia/Kolkata)
            </p>
          </div>
        </div>
      </div>

      {timeLeft.reached ? (
        <div
          className="rounded-2xl p-6 text-center border flex flex-col items-center gap-2"
          style={{ background: "var(--primary-soft)", borderColor: "var(--primary)" }}
        >
          <Sparkles className="h-7 w-7 text-primary-theme" />
          <div className="font-editorial text-2xl font-bold">It&apos;s Reunion Day!</div>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Welcome back to Rock View Farm House, Class of 2021!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
          {[
            { label: "Days", value: timeLeft.days },
            { label: "Hours", value: timeLeft.hours },
            { label: "Mins", value: timeLeft.minutes },
            { label: "Secs", value: timeLeft.seconds }
          ].map((u) => (
            <div
              key={u.label}
              className="rounded-2xl py-3.5 px-1.5 text-center border overflow-hidden"
              style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={u.value}
                  initial={{ y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 8, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="text-xl sm:text-3xl font-extrabold tabular-nums text-primary-theme"
                >
                  {String(u.value).padStart(2, "0")}
                </motion.div>
              </AnimatePresence>
              <div className="text-[10px] sm:text-[11px] font-semibold mt-0.5" style={{ color: "var(--text-muted)" }}>
                {u.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
