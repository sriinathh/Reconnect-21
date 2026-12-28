import React from "react";
import {
  Camera,
  Coffee,
  Flame,
  Gamepad2,
  MapPin,
  Music,
  Sparkles,
  UtensilsCrossed,
  Users
} from "lucide-react";
import type { TimelineItem } from "../types/reunion";

const ICONS = {
  arrival: MapPin,
  breakfast: Coffee,
  intro: Users,
  games: Gamepad2,
  lunch: UtensilsCrossed,
  music: Music,
  photos: Camera,
  snacks: Sparkles,
  bonfire: Flame
};

export default function ReunionTimeline({ items }: { items: TimelineItem[] }) {
  return (
    <div className="w-full">
      {/* Desktop horizontal scrollable timeline */}
      <div className="hidden lg:block relative overflow-x-auto pb-2">
        <div
          className="absolute top-[28px] left-8 right-8 h-[2px] border-t-2 border-dashed"
          style={{ borderColor: "var(--border-strong)" }}
        />
        <div className="grid grid-cols-9 gap-3 min-w-[920px] relative">
          {items.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <div key={item.id} className="flex flex-col items-center text-center group">
                <div
                  className="h-14 w-14 rounded-2xl flex items-center justify-center shadow-sm border transition-transform duration-300 group-hover:-translate-y-1 z-10"
                  style={{
                    background: "var(--surface)",
                    borderColor: "var(--border)",
                    color: item.accent
                  }}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <span
                  className="mt-2.5 h-2 w-2 rounded-full"
                  style={{ background: item.accent }}
                />
                <h4 className="mt-2 text-xs font-bold leading-snug" style={{ color: "var(--text)" }}>
                  {item.title}
                </h4>
                <span className="mt-0.5 text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                  {item.timeLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile & Tablet vertical timeline */}
      <div className="lg:hidden relative pl-9 space-y-4">
        <div
          className="absolute left-[15px] top-3 bottom-3 w-[2px]"
          style={{ background: "var(--border-strong)" }}
        />
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <div key={item.id} className="relative flex items-start gap-3">
              <span
                className="absolute -left-9 top-1 h-8 w-8 rounded-xl flex items-center justify-center border"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                  color: item.accent
                }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="flex-1 rounded-2xl p-3.5 border" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold">{item.title}</h4>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
                    {item.timeLabel}
                  </span>
                </div>
                <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
