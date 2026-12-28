import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, GraduationCap, Search, UserPlus, Users, X } from "lucide-react";
import { useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";
import type { Attendee } from "../types/reunion";

const AVATAR_COLORS = ["#2455d6", "#6757e8", "#0ea5d8", "#087a45", "#142b59", "#4f46e5"];
const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

export default function AttendeesPage() {
  const { namedAttendees } = useReunion();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "confirmed" | "pending">("all");
  const [sort, setSort] = useState<"az" | "za" | "recent">("az");
  const [selected, setSelected] = useState<Attendee | null>(null);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => setVisibleCount(12), [debouncedQuery, filter, sort]);

  const confirmedCount = namedAttendees.filter((a) => a.status === "Paid").length;

  const filtered = namedAttendees
    .filter((a) => {
      const matchName = a.name.toLowerCase().includes(debouncedQuery);
      const matchStatus = filter === "all" || (filter === "confirmed" ? a.status === "Paid" : a.status !== "Paid");
      return matchName && matchStatus;
    })
    .sort((a, b) => {
      if (sort === "za") return b.name.localeCompare(a.name);
      if (sort === "recent") return Number(b.serial || 0) - Number(a.serial || 0);
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="pt-28 pb-12 mx-auto max-w-[1220px] px-4 sm:px-6 space-y-8">
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
              Class of 2021
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-2">
              Friends Directory
            </h1>
            <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
              Only classmate names and RSVP status are displayed publicly. Private emails and phone numbers are never exposed.
            </p>
          </div>
          <Link
            to="/rsvp"
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold btn-primary-theme w-fit"
          >
            <UserPlus className="h-4 w-4" />
            I&apos;m Attending
          </Link>
        </div>
      </Reveal>

      {/* Compact Attendance Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl">
        <div className="theme-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>Listed Classmates</div>
          <div className="text-2xl font-extrabold text-primary-theme mt-0.5">{namedAttendees.length}</div>
        </div>
        <div className="theme-surface rounded-2xl p-4">
          <div className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>Confirmed</div>
          <div className="text-2xl font-extrabold text-primary-theme mt-0.5">{confirmedCount}</div>
        </div>
        <div className="theme-surface rounded-2xl p-4 col-span-2 sm:col-span-1">
          <div className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>Pending RSVP</div>
          <div className="text-2xl font-extrabold mt-0.5" style={{ color: "var(--text)" }}>
            {Math.max(0, namedAttendees.length - confirmedCount)}
          </div>
        </div>
      </div>

      {/* Search, Filter & Sort */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search classmates by name..."
            className="w-full rounded-full pl-11 pr-4 py-3 text-sm border outline-none"
            style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="rounded-full px-4 py-2 text-xs font-bold border cursor-pointer"
            style={{
              background: filter === "all" ? "var(--primary)" : "var(--surface)",
              color: filter === "all" ? "var(--primary-contrast)" : "var(--text-secondary)",
              borderColor: filter === "all" ? "var(--primary)" : "var(--border)"
            }}
          >
            All Registered
          </button>
          <button
            type="button"
            onClick={() => setFilter("pending")}
            className="rounded-full px-4 py-2 text-xs font-bold border cursor-pointer"
            style={{
              background: filter === "pending" ? "var(--primary)" : "var(--surface)",
              color: filter === "pending" ? "var(--primary-contrast)" : "var(--text-secondary)",
              borderColor: filter === "pending" ? "var(--primary)" : "var(--border)"
            }}
          >
            Pending
          </button>
          <button
            type="button"
            onClick={() => setFilter("confirmed")}
            className="rounded-full px-4 py-2 text-xs font-bold border cursor-pointer"
            style={{
              background: filter === "confirmed" ? "var(--primary)" : "var(--surface)",
              color: filter === "confirmed" ? "var(--primary-contrast)" : "var(--text-secondary)",
              borderColor: filter === "confirmed" ? "var(--primary)" : "var(--border)"
            }}
          >
            Confirmed
          </button>
          <select
            aria-label="Sort classmates"
            value={sort}
            onChange={(e) => setSort(e.target.value as "az" | "za" | "recent")}
            className="rounded-full px-4 py-2 text-xs font-bold border outline-none cursor-pointer"
            style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          >
            <option value="az">Sort: A → Z</option>
            <option value="za">Sort: Z → A</option>
            <option value="recent">Recently Joined</option>
          </select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.slice(0, visibleCount).map((a, idx) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setSelected(a)}
              className="theme-surface rounded-2xl p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:-translate-y-1 transition-transform"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-12 w-12 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-xs"
                  style={{ backgroundColor: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}
                >
                  {getInitials(a.name)}
                </div>
                <div className="min-w-0">
                  <div className="font-bold truncate">{a.name}</div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Class of 2021
                  </div>
                </div>
              </div>
              <span
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold shrink-0"
                style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {a.status === "Paid" ? "Confirmed" : "Joined"}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="theme-surface rounded-3xl p-12 text-center">
          <Users className="h-10 w-10 mx-auto text-primary-theme opacity-75" />
          <h3 className="font-bold text-lg mt-3">
            {query ? "No matching friends found" : "Be the first to join!"}
          </h3>
          <p className="text-sm mt-1 max-w-md mx-auto" style={{ color: "var(--text-secondary)" }}>
            Real classmate names appear here as friends RSVP — we never invent fake names.
          </p>
        </div>
      )}
      {filtered.length > visibleCount && (
        <div className="text-center">
          <button type="button" onClick={() => setVisibleCount((count) => count + 12)} className="rounded-full px-6 py-3 text-sm font-bold btn-outline-theme">
            Load More Friends ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}

      {/* Profile Detail Modal (Privacy-Safe) */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="theme-surface-elevated w-full max-w-sm rounded-3xl p-7 text-center relative space-y-4"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close profile modal"
                className="absolute top-4 right-4 h-8 w-8 rounded-full border flex items-center justify-center cursor-pointer"
                style={{ borderColor: "var(--border)" }}
              >
                <X className="h-4 w-4" />
              </button>
              <div
                className="h-20 w-20 rounded-full mx-auto flex items-center justify-center text-2xl font-extrabold text-white shadow-lg"
                style={{ background: "linear-gradient(135deg, var(--primary), var(--accent-purple))" }}
              >
                {getInitials(selected.name)}
              </div>
              <div>
                <h3 className="font-editorial text-2xl font-bold">{selected.name}</h3>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-theme mt-1">
                  <GraduationCap className="h-4 w-4" />
                  Class of 2021
                </div>
              </div>
              <div className="rounded-2xl p-3.5 border text-xs" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text-secondary)" }}>
                Status: <strong className="text-primary-theme">{selected.status === "Paid" ? "Confirmed" : "Registered"}</strong>
                <div className="mt-1">Private contact details are protected and hidden publicly.</div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
