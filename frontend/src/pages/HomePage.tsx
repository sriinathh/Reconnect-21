import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  Camera,
  ChevronRight,
  Flame,
  Gamepad2,
  GraduationCap,
  Heart,
  MapPin,
  Music,
  Navigation,
  Sparkles,
  Users,
  UtensilsCrossed
} from "lucide-react";
import heroReunionImg from "../assets/hero-reunion.jpg";
import venueFarmhouseImg from "../assets/venue-farmhouse.jpg";
import { CONFIGURABLE_TIMELINE, useReunion } from "../contexts/ReunionContext";
import { BotanicalLeaf, Reveal } from "../components/MotionPrimitives";
import ReunionTimeline from "../components/ReunionTimeline";
import CountdownCard from "../components/CountdownCard";
import { CalendarModal, VenueModal } from "../components/EventModals";

const AVATAR_COLORS = ["#087a45", "#1d4ed8", "#d97706", "#7c3aed", "#dc2626", "#0d9488"];
const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

const HIGHLIGHTS = [
  {
    title: "Food & Drinks",
    desc: "Breakfast, snacks and delicious refreshments.",
    icon: UtensilsCrossed,
    bg: "rgba(234, 88, 12, 0.12)",
    color: "#ea580c"
  },
  {
    title: "Music & Fun",
    desc: "Music, entertainment and fun.",
    icon: Music,
    bg: "rgba(124, 58, 237, 0.12)",
    color: "#7c3aed"
  },
  {
    title: "Games & Activities",
    desc: "Friendly competitions and team games.",
    icon: Gamepad2,
    bg: "rgba(8, 122, 69, 0.13)",
    color: "#087a45"
  },
  {
    title: "Group Photos",
    desc: "Capture unforgettable moments.",
    icon: Camera,
    bg: "rgba(37, 99, 235, 0.12)",
    color: "#2563eb"
  },
  {
    title: "Bonfire & More",
    desc: "Relax, talk and enjoy the evening.",
    icon: Flame,
    bg: "rgba(217, 119, 6, 0.14)",
    color: "#d97706"
  }
];

const JOURNEY = [
  {
    year: "2021",
    title: "Where It All Began",
    desc: "Our Class of 2021 journey began — classrooms, endless laughs, exams, and friendships that lasted."
  },
  {
    year: "2022–2026",
    title: "Different Journeys",
    desc: "New cities, careers, colleges, and dreams — every path unique, yet the memories stayed close."
  },
  {
    year: "2027",
    title: "ReConnect-21",
    desc: "Back together again at Rock View Farm House on Sunday, 17 January 2027. One unforgettable day."
  }
];

export default function HomePage() {
  const { settings, namedAttendees, media, memories } = useReunion();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [venueOpen, setVenueOpen] = useState(false);

  return (
    <div className="relative overflow-x-clip">
      <BotanicalLeaf className="hidden lg:block fixed top-24 left-2 w-24 h-24 z-10" rotate={-15} />
      <BotanicalLeaf className="hidden lg:block fixed top-44 right-4 w-20 h-20 z-10" rotate={135} floatDelay={1.8} />

      {/* =====================================================
          HERO SECTION
          ===================================================== */}
      <section className="relative pt-24 sm:pt-28 pb-10">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6">
          <div
            className="relative rounded-[32px] overflow-hidden min-h-[500px] sm:min-h-[560px] flex items-center shadow-2xl border"
            style={{ borderColor: "var(--border)" }}
          >
            <motion.img
              src={heroReunionImg}
              alt="Class of 2021 friends standing together at sunset at a farmhouse"
              initial={{ scale: 1.06, opacity: 0.92 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover object-right"
            />
            <div className="absolute inset-0" style={{ background: "var(--hero-overlay)" }} />

            <motion.div
              initial={{ opacity: 0, rotate: -8, y: 12 }}
              animate={{ opacity: 1, rotate: -6, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="hidden md:block absolute top-8 right-10 font-handwriting text-3xl lg:text-4xl font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] text-right leading-tight"
            >
              Once Classmates,
              <br />
              Always Connected! ♡
            </motion.div>

            <div className="relative z-10 max-w-xl p-6 sm:p-12 lg:p-14">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] uppercase mb-3"
                style={{ color: "var(--text-secondary)" }}
              >
                <span className="h-[1px] w-8" style={{ background: "var(--primary)" }} />
                Class of 2021
                <span className="h-[1px] w-8" style={{ background: "var(--primary)" }} />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="font-editorial text-5xl sm:text-6xl lg:text-[68px] font-bold leading-[1.02] tracking-tight"
                style={{ color: "var(--text)" }}
              >
                ReConnect<span className="text-gradient-brand">-21</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16 }}
                className="mt-3 font-editorial italic text-xl sm:text-2xl text-primary-theme"
              >
                The Reunion We&apos;ve Been Waiting For...
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22 }}
                className="mt-4 text-sm sm:text-base leading-relaxed max-w-md"
                style={{ color: "var(--text-secondary)" }}
              >
                &ldquo;Some friendships never fade. Some memories never disappear. It&apos;s time to reconnect.&rdquo;
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28 }}
                className="mt-7 flex flex-col sm:flex-row gap-3"
              >
                <Link
                  to="/rsvp"
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold btn-primary-theme shadow-lg"
                >
                  <CalendarCheck className="h-4 w-4" />
                  I&apos;m Attending
                </Link>
                <Link
                  to="/memories"
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold btn-outline-theme"
                >
                  <Heart className="h-4 w-4 text-primary-theme" />
                  Explore Memories
                </Link>
              </motion.div>
            </div>
          </div>

          {/* =====================================================
              CLICKABLE EVENT INFO BAR — ONLY EVENT DATE & VENUE
              ===================================================== */}
          <Reveal delay={0.1} className="-mt-7 sm:-mt-9 relative z-20 mx-auto max-w-[820px] px-2">
            <div
              className="theme-surface-elevated rounded-3xl grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x overflow-hidden"
              style={{ borderColor: "var(--border)" }}
            >
              <button
                type="button"
                onClick={() => setCalendarOpen(true)}
                className="group flex items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-black/[0.02] cursor-pointer"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                    style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
                  >
                    <Calendar className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                      Event Date
                    </div>
                    <div className="text-sm sm:text-base font-bold truncate" style={{ color: "var(--text)" }}>
                      Sunday, 17 January 2027
                    </div>
                    <div className="text-[11px] text-primary-theme font-semibold">
                      Tap to add to Calendar
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-primary-theme shrink-0 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => setVenueOpen(true)}
                className="group flex items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-black/[0.02] cursor-pointer"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                    style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
                  >
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                      Venue
                    </div>
                    <div className="text-sm sm:text-base font-bold truncate" style={{ color: "var(--text)" }}>
                      Rock View Farm House
                    </div>
                    <div className="text-[11px] text-primary-theme font-semibold">
                      Tap for Map &amp; Directions
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-primary-theme shrink-0 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          ABOUT + 5 EVENT HIGHLIGHTS
          ===================================================== */}
      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Reveal className="lg:col-span-4">
            <div className="theme-surface rounded-3xl p-7 h-full flex flex-col justify-between">
              <div>
                <div
                  className="h-12 w-12 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
                >
                  <GraduationCap className="h-6 w-6" />
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold">
                  More Than a Reunion.
                </h2>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  A special gathering of our Class of 2021 friends to meet again, share stories, celebrate friendship and create new memories.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t text-xs font-semibold flex items-center justify-between" style={{ borderColor: "var(--border)", color: "var(--primary)" }}>
                <span>Class of 2021</span>
                <span>Once Classmates, Forever Connected</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-8">
            <div className="theme-surface rounded-3xl p-7 h-full">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-xl">Event Highlights</h2>
                <Link to="/event" className="text-xs font-semibold text-primary-theme inline-flex items-center gap-1 hover:underline">
                  Full Schedule <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {HIGHLIGHTS.map((h) => {
                  const Icon = h.icon;
                  return (
                    <motion.div
                      key={h.title}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-2xl p-4 text-center border flex flex-col items-center"
                      style={{ background: h.bg, borderColor: "var(--border)" }}
                    >
                      <span
                        className="h-11 w-11 rounded-2xl flex items-center justify-center mb-2.5 border"
                        style={{ color: h.color, background: "var(--surface)", borderColor: "var(--border)" }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="text-xs font-bold leading-snug" style={{ color: "var(--text)" }}>
                        {h.title}
                      </h3>
                      <p className="text-[11px] mt-1 leading-snug" style={{ color: "var(--text-secondary)" }}>
                        {h.desc}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          OUR JOURNEY (2021 → 2027) + FRIENDS SUMMARY
          ===================================================== */}
      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Reveal className="lg:col-span-8">
            <div className="theme-surface rounded-3xl p-6 sm:p-7 h-full">
              <div className="flex items-center gap-2 mb-5">
                <Sparkles className="h-5 w-5 text-primary-theme" />
                <h2 className="font-bold text-xl">Our Journey: 2021 to 2027</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {JOURNEY.map((j) => (
                  <div
                    key={j.year}
                    className="rounded-2xl p-4 border"
                    style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}
                  >
                    <div className="text-xs font-extrabold tracking-widest uppercase text-primary-theme">
                      {j.year}
                    </div>
                    <h3 className="font-editorial text-lg font-bold mt-1">{j.title}</h3>
                    <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {j.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-4">
            <div className="theme-surface rounded-3xl p-6 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <span
                    className="h-9 w-9 rounded-xl flex items-center justify-center"
                    style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
                  >
                    <Users className="h-4 w-4" />
                  </span>
                  <h3 className="font-bold text-lg">Who&apos;s Coming</h3>
                </div>
                <div className="mt-4 flex items-center flex-wrap gap-2">
                  {namedAttendees.length > 0 ? (
                    namedAttendees.slice(0, 8).map((a, idx) => (
                      <div
                        key={a.id}
                        title={a.name}
                        className="h-10 w-10 rounded-full flex items-center justify-center text-xs font-extrabold text-white shadow-xs"
                        style={{ backgroundColor: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}
                      >
                        {getInitials(a.name)}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      Classmates who confirm their RSVP appear here with their initials — private details are never shown publicly.
                    </p>
                  )}
                </div>
              </div>
              <Link
                to="/friends"
                className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold btn-outline-theme"
              >
                View Friends <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          EVENT TIMELINE (ALL TBD) + COUNTDOWN (IST)
          ===================================================== */}
      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Reveal className="lg:col-span-8">
            <div className="theme-surface rounded-3xl p-6 sm:p-7 h-full">
              <div className="flex items-center gap-2.5 mb-6">
                <span
                  className="h-9 w-9 rounded-xl flex items-center justify-center"
                  style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
                >
                  <Calendar className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-bold text-lg leading-tight">Event Plan</h3>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Tentative schedule — times will be confirmed by the organizer.
                  </p>
                </div>
              </div>
              <ReunionTimeline items={CONFIGURABLE_TIMELINE} />
            </div>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-4">
            <CountdownCard eventDateISO={settings.eventDateISO} />
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          VENUE PREVIEW + MEMORIES GALLERY PREVIEW
          ===================================================== */}
      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Reveal className="lg:col-span-7">
            <div className="theme-surface rounded-3xl p-6 h-full grid grid-cols-1 sm:grid-cols-5 gap-5 items-center">
              <div className="sm:col-span-3 rounded-2xl overflow-hidden aspect-[16/10] shadow-md">
                <img
                  src={venueFarmhouseImg}
                  alt="Rock View Farm House lawn at twilight"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
              </div>
              <div className="sm:col-span-2 flex flex-col justify-between h-full py-1 space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary-theme">
                    Farmhouse Experience
                  </span>
                  <h3 className="font-editorial text-2xl font-bold mt-1">
                    Rock View Farm House
                  </h3>
                  <p className="text-xs mt-1.5" style={{ color: "var(--text-secondary)" }}>
                    Manoharabad, Telangana, India
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setVenueOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-primary-theme cursor-pointer"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Directions
                  </button>
                  <Link
                    to="/venue"
                    className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme"
                  >
                    Explore <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-5">
            <div className="theme-surface rounded-3xl p-6 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Camera className="h-5 w-5 text-primary-theme" />
                  <h3 className="font-bold text-lg">Memories Gallery</h3>
                </div>
                <Link to="/gallery" className="text-xs font-bold text-primary-theme inline-flex items-center gap-1 hover:underline">
                  View Gallery <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {media.length > 0 ? (
                <div className="grid grid-cols-3 gap-2.5">
                  {media.slice(0, 3).map((m) => (
                    <Link key={m.id} to="/gallery" className="rounded-xl overflow-hidden aspect-square bg-black/10">
                      {m.type === "video" ? (
                        <video src={m.src} className="w-full h-full object-cover" muted />
                      ) : (
                        <img src={m.src} alt={m.title} className="w-full h-full object-cover hover:scale-105 transition-transform" loading="lazy" />
                      )}
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <img src={heroReunionImg} alt="Sunset reunion" className="rounded-xl aspect-[4/3] object-cover" loading="lazy" />
                  <img src={venueFarmhouseImg} alt="Farmhouse twilight" className="rounded-xl aspect-[4/3] object-cover" loading="lazy" />
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          FRIENDSHIP WALL / TESTIMONIALS PREVIEW
          ===================================================== */}
      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-6">
        <Reveal>
          <div className="theme-surface rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary-theme">
                  Friendship Wall
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold">
                  Wishes &amp; Memories From the Batch
                </h2>
              </div>
              <Link
                to="/memories"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme"
              >
                Open Friendship Wall <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(memories.length > 0 ? memories.slice(0, 3) : [
                {
                  id: "intro-1",
                  author: "ReConnect-21",
                  tag: "Class of 2021",
                  message: "Different journeys, countless memories, one friendship. Leave your note on the Friendship Wall!",
                  time: "Featured"
                }
              ]).map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl p-5 border flex flex-col justify-between gap-3"
                  style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}
                >
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    &ldquo;{m.message}&rdquo;
                  </p>
                  <div className="flex items-center justify-between text-xs pt-2 border-t" style={{ borderColor: "var(--border)" }}>
                    <strong style={{ color: "var(--text)" }}>{m.author}</strong>
                    <span className="text-[11px] font-semibold text-primary-theme">{m.tag}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Modals */}
      <CalendarModal open={calendarOpen} onClose={() => setCalendarOpen(false)} />
      <VenueModal open={venueOpen} onClose={() => setVenueOpen(false)} />
    </div>
  );
}
