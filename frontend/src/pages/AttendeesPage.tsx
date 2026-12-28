import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Search, UserPlus, Users } from "lucide-react";
import { useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";

const AVATAR_COLORS = ["#087a45", "#1d4ed8", "#d97706", "#7c3aed", "#dc2626", "#0d9488"];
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
  const [filter, setFilter] = useState<"all" | "confirmed">("all");

  const filtered = namedAttendees.filter((a) => {
    const matchName = a.name.toLowerCase().includes(query.toLowerCase());
    const matchStatus = filter === "all" || a.status === "Paid";
    return matchName && matchStatus;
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

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search friends by name..."
            className="w-full rounded-full pl-11 pr-4 py-3 text-sm border outline-none"
            style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          />
        </div>
        <div className="flex gap-2">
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
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((a, idx) => (
            <div key={a.id} className="theme-surface rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-12 w-12 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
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
            </div>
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
    </div>
  );
}
