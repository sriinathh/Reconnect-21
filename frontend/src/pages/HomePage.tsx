import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Award,
  Calendar,
  CalendarCheck,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Coffee,
  Copy,
  Gamepad2,
  GraduationCap,
  Heart,
  MapPin,
  MapPinned,
  MessageCircle,
  Music,
  Navigation,
  PartyPopper,
  Play,
  Share2,
  Sparkles,
  ThumbsUp,
  Trophy,
  Users,
  UtensilsCrossed,
  X
} from "lucide-react";
import heroReunionImg from "../assets/hero-reunion.jpg";
import venueFarmhouseImg from "../assets/venue-farmhouse.jpg";
import { useReunion } from "../contexts/ReunionContext";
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
    title: "Reconnect with Friends",
    desc: "Find classmates and see who has registered.",
    icon: Users,
    to: "/friends",
    bg: "rgba(36, 85, 214, 0.11)",
    color: "#2455d6"
  },
  {
    title: "Relive Old Memories",
    desc: "Visit the Friendship Wall and share a story.",
    icon: Heart,
    to: "/memories",
    bg: "rgba(124, 58, 237, 0.12)",
    color: "#7c3aed"
  },
  {
    title: "Music & Dance",
    desc: "Help shape the reunion playlist with your vote.",
    icon: Music,
    to: "/memories",
    bg: "rgba(124, 58, 237, 0.12)",
    color: "#7c3aed"
  },
  {
    title: "Games & Activities",
    desc: "See the organizer-managed reunion outline.",
    icon: Gamepad2,
    to: "/event",
    bg: "rgba(14, 165, 216, 0.12)",
    color: "#0ea5d8"
  },
  {
    title: "Food & Refreshments",
    desc: "Check back for menu details from the organizer.",
    icon: UtensilsCrossed,
    to: "/venue",
    bg: "rgba(234, 88, 12, 0.12)",
    color: "#ea580c"
  },
  {
    title: "Group Moments",
    desc: "Browse approved photos or submit a memory.",
    icon: Camera,
    to: "/gallery",
    bg: "rgba(103, 87, 232, 0.12)",
    color: "#6757e8"
  }
];

const JOURNEY = [
  {
    year: "2021",
    title: "Class of 2021",
    desc: "A shared chapter that gave this group of classmates a name and a reason to keep in touch."
  },
  {
    year: "2022–2026",
    title: "Different Journeys",
    desc: "Every classmate has carried their own story forward. Bring yours back to the conversation."
  },
  {
    year: "2027",
    title: "ReConnect-21",
    desc: "The Class of 2021 reunion is planned for Rock View Farm House on Sunday, 17 January 2027."
  }
];

interface HomePollOption {
  id: string;
  label: string;
  votes: number;
}

interface HomePoll {
  id: string;
  question: string;
  options: HomePollOption[];
}

const HOME_FAQS = [
  { q: "When is the reunion?", a: "Sunday, 17 January 2027. The start time is still to be finalized by the organizer." },
  { q: "Where is the venue?", a: "Rock View Farm House, Manoharabad, Telangana. Visit the Venue page for the map and directions." },
  { q: "How do I confirm attendance?", a: "Use the Join ReConnect button to submit your RSVP. Your contact details stay private." },
  { q: "Can I upload old photographs?", a: "Yes. Submit photos or videos through the Gallery; the organizer reviews them before they appear publicly." },
  { q: "Can I bring a friend?", a: "Please check with the organizer before bringing an additional guest so arrangements can be confirmed." },
  { q: "How do I contact the organizer?", a: "Use the Contact page or email reconnect2021@gmail.com." }
];

const FOOD_CATEGORIES = [
  { title: "Breakfast", icon: Coffee },
  { title: "Morning Snacks", icon: UtensilsCrossed },
  { title: "Lunch", icon: UtensilsCrossed },
  { title: "Drinks", icon: Coffee },
  { title: "Evening Snacks", icon: Coffee },
  { title: "Dinner", icon: UtensilsCrossed }
];

export default function HomePage() {
  const { settings, namedAttendees, media, memories, schedule, loading, likeMedia, showToast } = useReunion();
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroImageY = useTransform(scrollYProgress, [0, 1], [0, 55]);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [venueOpen, setVenueOpen] = useState(false);
  const [polls, setPolls] = useState<HomePoll[]>([]);
  const [pollsLoading, setPollsLoading] = useState(true);
  const [pollError, setPollError] = useState("");
  const [votedPolls, setVotedPolls] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("rc21_voted_polls") || "{}");
    } catch {
      return {};
    }
  });
  const [likedMediaIds, setLikedMediaIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("rc21_liked_media") || "[]");
    } catch {
      return [];
    }
  });
  const [selectedMemoryId, setSelectedMemoryId] = useState<string | null>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  useEffect(() => {
    fetch(`${(import.meta.env.VITE_API_URL || "").replace(/\/$/, "")}/api/polls`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Polls are unavailable.");
        if (Array.isArray(data)) setPolls(data);
        else throw new Error("Polls returned an invalid response.");
      })
      .catch((error: unknown) => setPollError(error instanceof Error ? error.message : "Could not load polls."))
      .finally(() => setPollsLoading(false));
  }, []);

  const vote = async (poll: HomePoll, optionId: string) => {
    if (votedPolls[poll.id]) {
      showToast("You have already voted in this poll on this browser.");
      return;
    }
    let voterToken = localStorage.getItem("rc21_voter_token");
    if (!voterToken) {
      voterToken = crypto.randomUUID();
      localStorage.setItem("rc21_voter_token", voterToken);
    }
    try {
      const response = await fetch(`${(import.meta.env.VITE_API_URL || "").replace(/\/$/, "")}/api/polls/${poll.id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId, voterToken })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your vote.");
      const next = { ...votedPolls, [poll.id]: optionId };
      setVotedPolls(next);
      localStorage.setItem("rc21_voted_polls", JSON.stringify(next));
      setPolls((current) => current.map((item) => item.id === poll.id ? data : item));
      showToast("Vote recorded.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save your vote.");
    }
  };

  const toggleLike = async (id: string) => {
    if (likedMediaIds.includes(id)) {
      showToast("You have already liked this memory on this browser.");
      return;
    }
    try {
      await likeMedia(id);
      const next = [...likedMediaIds, id];
      setLikedMediaIds(next);
      localStorage.setItem("rc21_liked_media", JSON.stringify(next));
      showToast("Memory liked.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not like this memory.");
    }
  };

  const shareMemory = async (title: string, src: string) => {
    const url = src.startsWith("http") ? src : `${window.location.origin}${src}`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        showToast("Memory link copied.");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") showToast("Could not share this memory.");
    }
  };

  const confirmedCount = namedAttendees.filter((attendee) => attendee.status === "Paid").length;
  const selectedMemory = media.find((item) => item.id === selectedMemoryId) || null;

  return (
    <div className="relative overflow-x-clip">
      <BotanicalLeaf className="hidden lg:block fixed top-24 left-2 w-24 h-24 z-10" rotate={-15} />
      <BotanicalLeaf className="hidden lg:block fixed top-44 right-4 w-20 h-20 z-10" rotate={135} floatDelay={1.8} />

      {/* =====================================================
          HERO SECTION
          ===================================================== */}
      <section ref={heroRef} className="relative pt-24 sm:pt-28 pb-10">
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
              style={{ y: prefersReducedMotion ? 0 : heroImageY }}
              className="absolute inset-0 w-full h-full object-cover object-right"
            />
            <div className="absolute inset-0" style={{ background: "var(--hero-overlay)" }} />
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute bottom-16 right-16 hidden h-28 w-28 rounded-full border border-white/30 bg-white/10 shadow-2xl backdrop-blur-md md:block"
              />
            )}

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

            <div className="relative z-10 w-full min-w-0 max-w-xl p-6 sm:p-12 lg:p-14">
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45 }}
                className="mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold tracking-wide backdrop-blur-md"
                style={{ background: "color-mix(in srgb, var(--surface) 78%, transparent)", borderColor: "var(--border)", color: "var(--text)" }}
              >
                <GraduationCap className="h-4 w-4 text-primary-theme" />
                ReConnect<span className="text-primary-theme">-21</span>
                <span className="h-1 w-1 rounded-full bg-primary-theme" />
                Class of 2021
              </motion.div>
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
                className="w-full max-w-full break-words font-editorial text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
                style={{ color: "var(--text)" }}
              >
                Once Classmates,
                <br />
                <span className="text-gradient-brand">Forever Connected.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16 }}
                className="mt-3 font-editorial italic text-xl sm:text-2xl text-primary-theme"
              >
                Different journeys. Countless memories.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22 }}
                className="mt-4 text-sm sm:text-base leading-relaxed max-w-md"
                style={{ color: "var(--text-secondary)" }}
              >
                One beautiful friendship that brings us together again.
              </motion.p>

              <div className="mt-5 inline-flex max-w-full items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold backdrop-blur-md"
                style={{ background: "color-mix(in srgb, var(--surface) 82%, transparent)", borderColor: "var(--border)", color: "var(--text-secondary)" }}
              >
                <Calendar className="h-4 w-4 shrink-0 text-primary-theme" />
                <span className="min-w-0 flex-1 truncate">{settings.eventDateDisplay || "Sunday, 17 January 2027"}</span>
                <span aria-hidden="true" className="opacity-50">·</span>
                <MapPin className="h-4 w-4 shrink-0 text-primary-theme" />
                <span className="min-w-0 flex-1 truncate">{settings.farmhouseName}</span>
              </div>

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
                <button
                  type="button"
                  onClick={() => document.getElementById("our-story")?.scrollIntoView({ behavior: "smooth" })}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-primary-theme transition-colors hover:bg-[var(--primary-soft)]"
                >
                  <Play className="h-4 w-4" />
                  Watch Our Journey
                </button>
              </motion.div>
              <button
                type="button"
                onClick={() => document.getElementById("home-countdown")?.scrollIntoView({ behavior: "smooth" })}
                className="mt-5 inline-flex min-h-10 items-center gap-2 text-xs font-semibold transition-colors hover:text-primary-theme"
                style={{ color: "var(--text-muted)" }}
                aria-label="Scroll to discover the reunion experience"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border animate-bounce" style={{ borderColor: "var(--border-strong)" }}>
                  <ChevronDown className="h-4 w-4" />
                </span>
                Scroll to discover
              </button>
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

      <section id="home-countdown" className="mx-auto mt-6 w-full max-w-[1220px] px-4 sm:px-6">
        <Reveal>
          <div className="overflow-hidden rounded-[2rem] p-5 shadow-xl sm:p-8 lg:grid lg:grid-cols-[1fr_auto] lg:items-center lg:gap-8" style={{ background: "var(--banner-bg)" }}>
            <div className="mb-5 text-white lg:mb-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em]">
                <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                The next chapter is getting closer
              </span>
              <h2 className="mt-4 max-w-xl font-editorial text-3xl font-bold leading-tight sm:text-4xl">
                Every second brings us closer to reconnecting.
              </h2>
              <p className="mt-2 text-sm text-white/75">A little countdown to one very special day together.</p>
              <Link to="/event" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/25">
                See event details <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="w-full lg:w-[440px]">
              <CountdownCard eventDateISO={settings.eventDateISO} />
            </div>
          </div>
        </Reveal>
      </section>

      <section id="our-story" className="mx-auto mt-10 max-w-[1220px] px-4 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border p-6 sm:p-9" style={{ background: "linear-gradient(135deg, var(--surface), var(--bg-soft))", borderColor: "var(--border)" }}>
            <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--accent-purple) 15%, transparent)" }} />
            <div className="relative">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-primary-theme">
                <Sparkles className="h-4 w-4" /> Class of 2021
              </span>
              <h2 className="mt-2 max-w-2xl font-editorial text-3xl font-bold sm:text-4xl">Our Story. Our Memories. Our Forever.</h2>
              <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--text-secondary)" }}>
                One shared chapter, many individual journeys, and a reunion date on the calendar. Add your own memory to the story.
              </p>
              <div className="relative mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
                <span className="absolute left-[8%] right-[8%] top-5 hidden h-px md:block" style={{ background: "var(--border-strong)" }} />
                {JOURNEY.map((milestone, index) => (
                  <motion.article
                    key={milestone.year}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08, duration: 0.35 }}
                    className="relative rounded-2xl border p-5"
                    style={{ background: "var(--surface)", borderColor: "var(--border)" }}
                  >
                    <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-4 text-xs font-extrabold text-white shadow-md" style={{ background: "var(--primary)", borderColor: "var(--surface)" }}>
                      {index + 1}
                    </span>
                    <div className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary-theme">{milestone.year}</div>
                    <h3 className="mt-1 font-editorial text-xl font-bold">{milestone.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{milestone.desc}</p>
                  </motion.article>
                ))}
              </div>
              {media.length > 0 && (
                <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                  {media.slice(0, 3).map((item) => (
                    <Link key={item.id} to="/gallery" className="group relative aspect-[4/3] overflow-hidden rounded-xl">
                      {item.type === "video"
                        ? <video src={item.src} className="h-full w-full object-cover" muted preload="metadata" />
                        : <img src={item.src} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                      <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/75 to-transparent px-2 pb-2 pt-5 text-[10px] font-semibold text-white sm:text-xs">{item.title}</span>
                    </Link>
                  ))}
                </div>
              )}
              <Link to="/memories" className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-primary-theme hover:underline">
                Add a memory to our story <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* =====================================================
          REUNION EXPERIENCE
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
              <p className="mb-5 text-sm" style={{ color: "var(--text-secondary)" }}>A few things to look forward to—follow a card to explore more.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {HIGHLIGHTS.map((h) => {
                  const Icon = h.icon;
                  return (
                    <Link key={h.title} to={h.to} className="group rounded-2xl focus-visible:outline-offset-2">
                    <motion.div
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="h-full rounded-2xl p-4 text-center border flex flex-col items-center transition-shadow group-hover:shadow-lg"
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
                    </Link>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] p-6 sm:p-8" style={{ background: "var(--banner-bg)" }}>
            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-2 -top-12 h-48 w-48 rounded-full border border-white/10" />
            <div className="relative grid grid-cols-1 gap-7 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="text-white">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">The Class of 2021 is gathering</span>
                <h2 className="mt-2 font-editorial text-3xl font-bold sm:text-4xl">Your Friends Are Waiting!</h2>
                <p className="mt-2 max-w-xl text-sm text-white/75">A real-time look at classmates registered so far. Only names and attendance status are shown.</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link to="/friends" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#142b59] shadow-md">
                    View Friends <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link to="/rsvp" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-md">
                    I&apos;m Attending <CalendarCheck className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
              <div className="rounded-3xl border border-white/20 bg-white/10 p-5 text-white backdrop-blur-xl sm:min-w-[320px]">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "Registered", value: namedAttendees.length },
                    { label: "Confirmed", value: confirmedCount },
                    { label: "Awaiting", value: Math.max(0, namedAttendees.length - confirmedCount) }
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-2xl bg-slate-950/15 px-2 py-3">
                      <motion.div key={loading ? "loading" : stat.value} className="text-2xl font-extrabold tabular-nums sm:text-3xl">
                        {loading ? "—" : stat.value}
                      </motion.div>
                      <div className="mt-1 text-[10px] font-semibold text-white/70">{stat.label}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-center" aria-label="Registered classmates">
                  {loading ? (
                    [0, 1, 2, 3, 4].map((item) => <span key={item} className="-ml-2 h-11 w-11 animate-pulse rounded-full border-2 border-white/70 first:ml-0" style={{ background: "rgba(255,255,255,.2)" }} />)
                  ) : namedAttendees.length ? (
                    namedAttendees.slice(0, 6).map((attendee, index) => (
                      <span key={attendee.id} title={attendee.name} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/80 text-[11px] font-extrabold text-white first:ml-0" style={{ backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length], zIndex: 6 - index }}>
                        {getInitials(attendee.name)}
                        {attendee.status === "Paid" && <CheckCircle2 className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-white text-emerald-600" />}
                      </span>
                    ))
                  ) : (
                    <p className="py-2 text-center text-xs text-white/75">Be the first classmate on the list.</p>
                  )}
                </div>
                <div className="mt-3 text-center text-[11px] text-white/70">No private contact details are displayed.</div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-10">
        <Reveal>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-theme">Approved memories from the community</span>
              <h2 className="font-editorial text-3xl font-bold sm:text-4xl">Moments That Never Fade.</h2>
              <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>Real submissions, shared by classmates and approved by the organizer.</p>
            </div>
            <Link to="/gallery" className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold btn-outline-theme">Explore Gallery <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[0, 1, 2, 3].map((item) => <div key={item} className="aspect-[4/5] animate-pulse rounded-2xl" style={{ background: "var(--bg-soft)" }} />)}
            </div>
          ) : media.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {media.slice(0, 4).map((item, index) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06, duration: 0.35 }}
                  className={`theme-surface overflow-hidden rounded-2xl ${index === 0 ? "sm:row-span-2" : ""}`}
                >
                  <button type="button" onClick={() => setSelectedMemoryId(item.id)} className="group relative block w-full overflow-hidden">
                    {item.type === "video"
                      ? <video src={item.src} className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105" muted preload="metadata" />
                      : <img src={item.src} alt={item.title} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-10 text-left text-xs font-semibold text-white">{item.title}</span>
                  </button>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <span className="min-w-0 truncate text-[10px] sm:text-xs" style={{ color: "var(--text-muted)" }}>{item.category} · {item.subtitle}</span>
                    <div className="flex shrink-0 gap-1">
                      <button type="button" aria-label={`Like ${item.title}`} disabled={likedMediaIds.includes(item.id)} onClick={() => toggleLike(item.id)} className="flex h-9 min-w-9 items-center justify-center gap-1 rounded-full border px-2 text-[10px] font-bold disabled:opacity-60" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                        <ThumbsUp className="h-4 w-4 text-primary-theme" />{item.likes || 0}
                      </button>
                      <button type="button" aria-label={`Share ${item.title}`} onClick={() => shareMemory(item.title, item.src)} className="flex h-9 w-9 items-center justify-center rounded-full border" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                        <Share2 className="h-4 w-4 text-primary-theme" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="theme-surface rounded-3xl border-dashed p-8 text-center" style={{ borderColor: "var(--border-strong)" }}>
              <Camera className="mx-auto h-8 w-8 text-primary-theme" />
              <p className="mt-3 font-semibold">Our public gallery is just getting started.</p>
              <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>Submit a photo or video; approved memories will appear here.</p>
              <Link to="/gallery" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary-theme hover:underline">Share a memory <ArrowRight className="h-4 w-4" /></Link>
            </div>
          )}
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-8">
        <Reveal>
          <div className="theme-surface relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-14 h-52 w-52 rounded-full blur-3xl" style={{ background: "color-mix(in srgb, var(--accent-blue) 15%, transparent)" }} />
            <div className="relative flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-theme"><MessageCircle className="h-4 w-4" /> Friendship Wall</span>
                <h2 className="mt-2 font-editorial text-3xl font-bold sm:text-4xl">Some Friendships Never Need a Reason.</h2>
                <p className="mt-2 max-w-xl text-sm" style={{ color: "var(--text-secondary)" }}>Notes and memories shared by classmates. New posts appear after organizer approval.</p>
              </div>
              <Link to="/memories" className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold btn-primary-theme"><MessageCircle className="h-4 w-4" /> Post a Message</Link>
            </div>
            {loading ? (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl" style={{ background: "var(--bg-soft)" }} />)}</div>
            ) : memories.length ? (
              <div className="relative mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
                {memories.slice(0, 3).map((memory, index) => (
                  <motion.article key={memory.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }} className="rounded-2xl border p-5" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                    <span className="font-editorial text-3xl leading-none text-primary-theme">&ldquo;</span>
                    <p className="mt-1 line-clamp-4 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{memory.message}</p>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3 text-xs" style={{ borderColor: "var(--border)" }}>
                      <span className="truncate font-bold">{memory.author}</span>
                      <span className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold text-primary-theme" style={{ background: "var(--primary-soft)" }}>{memory.tag}</span>
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed p-6 text-center text-sm" style={{ borderColor: "var(--border-strong)", color: "var(--text-muted)" }}>
                The wall is waiting for its first approved note. <Link to="/memories" className="font-bold text-primary-theme hover:underline">Leave a message</Link>
              </div>
            )}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          <Reveal>
            <div className="theme-surface rounded-3xl p-6 sm:p-8">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-theme">The day we reconnect</span>
                  <h2 className="font-editorial text-2xl font-bold sm:text-3xl">A Day Made for Catching Up</h2>
                  <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>Organizer-managed event stages. Exact timings remain unconfirmed.</p>
                </div>
                <Link to="/event" className="inline-flex items-center gap-1 text-xs font-bold text-primary-theme hover:underline">Full event plan <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
              <ReunionTimeline items={schedule} />
            </div>
          </Reveal>
          <Reveal delay={0.06}>
            <div className="theme-surface rounded-3xl p-6 h-full">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl text-primary-theme" style={{ background: "var(--primary-soft)" }}><Calendar className="h-5 w-5" /></span>
              <h3 className="mt-4 font-editorial text-2xl font-bold">Make the date yours</h3>
              <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>{settings.eventDateDisplay || "Sunday, 17 January 2027"} at {settings.farmhouseName}.</p>
              <button type="button" onClick={() => setCalendarOpen(true)} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold btn-primary-theme">
                <CalendarCheck className="h-4 w-4" /> Add to Calendar
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-6">
        <Reveal>
          <div className="theme-surface overflow-hidden rounded-[2rem]">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="relative min-h-[260px] overflow-hidden sm:min-h-[340px]">
                <img src={venueFarmhouseImg} alt="Rock View Farm House venue preview" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-slate-950/30 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                  <MapPin className="h-3.5 w-3.5" /> Reunion venue
                </span>
              </div>
              <div className="p-6 sm:p-9 lg:p-10">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-theme">A place to make new memories</span>
                <h2 className="mt-2 font-editorial text-3xl font-bold sm:text-4xl">An Unforgettable Day at a Beautiful Place.</h2>
                <h3 className="mt-4 text-lg font-bold">{settings.farmhouseName}</h3>
                <p className="mt-1 flex items-start gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                  <MapPinned className="mt-0.5 h-4 w-4 shrink-0 text-primary-theme" /> {settings.farmhouseAddress}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {(settings.facilities || []).map((facility) => (
                    <span key={facility} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold" style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text-secondary)" }}>
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary-theme" /> {facility}
                    </span>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button type="button" onClick={() => setVenueOpen(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold btn-primary-theme">
                    <Navigation className="h-4 w-4" /> Get Directions
                  </button>
                  <Link to="/venue" className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold btn-outline-theme">Explore Venue <ArrowRight className="h-4 w-4" /></Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto mt-10 max-w-[1220px] px-4 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] p-6 text-white sm:p-9" style={{ background: "var(--banner-bg)" }}>
            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute right-8 top-8 opacity-20"><Music className="h-28 w-28" /></div>
            <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto]">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/70"><Music className="h-4 w-4 text-amber-200" /> Music &amp; celebration</span>
                <h2 className="mt-2 max-w-2xl font-editorial text-3xl font-bold sm:text-4xl">Let&apos;s Bring Back the Good Times!</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">Help shape the reunion soundtrack. Share a song request or vote in the active organizer-created poll—no music plays automatically here.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to="/memories" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#142b59] shadow-md"><Music className="h-4 w-4" /> Suggest a Song</Link>
                <Link to="/event" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-bold text-white"><PartyPopper className="h-4 w-4" /> Event Plan</Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-8">
        <Reveal>
          <div className="theme-surface rounded-[2rem] p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-theme"><Users className="h-4 w-4" /> Your voice shapes the day</span>
                <h2 className="mt-1 font-editorial text-3xl font-bold sm:text-4xl">Reunion Polls</h2>
                <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>Vote in current organizer-created polls and see results update live.</p>
              </div>
              <Link to="/memories" className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold btn-outline-theme">More ways to participate <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            {pollsLoading ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{[0, 1].map((item) => <div key={item} className="h-48 animate-pulse rounded-2xl" style={{ background: "var(--bg-soft)" }} />)}</div>
            ) : pollError ? (
              <div role="status" className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-600">{pollError}</div>
            ) : polls.length ? (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {polls.map((poll) => {
                  const totalVotes = poll.options.reduce((total, option) => total + Number(option.votes || 0), 0);
                  const hasVoted = Boolean(votedPolls[poll.id]);
                  return (
                    <article key={poll.id} className="rounded-2xl border p-5 sm:p-6" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-bold">{poll.question}</h3>
                        <span className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold text-primary-theme" style={{ background: "var(--primary-soft)" }}>{totalVotes} votes</span>
                      </div>
                      {hasVoted && <p className="mt-2 text-xs font-semibold text-primary-theme">Your vote is in. Thanks for weighing in!</p>}
                      <div className="mt-4 space-y-2.5">
                        {poll.options.map((option) => {
                          const percentage = totalVotes ? Math.round((Number(option.votes || 0) / totalVotes) * 100) : 0;
                          return (
                            <button key={option.id} type="button" disabled={hasVoted} onClick={() => vote(poll, option.id)} className="relative w-full overflow-hidden rounded-xl border p-3 text-left transition-transform hover:-translate-y-0.5 disabled:cursor-default disabled:hover:translate-y-0" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                              <motion.span initial={{ width: 0 }} animate={{ width: `${percentage}%` }} transition={{ duration: 0.45 }} className="absolute inset-y-0 left-0 opacity-15" style={{ background: "var(--primary)" }} />
                              <span className="relative flex items-center justify-between gap-3 text-xs font-semibold">
                                <span>{option.label}</span>
                                <span className="shrink-0 text-primary-theme">{percentage}%</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed p-6 text-center text-sm" style={{ borderColor: "var(--border-strong)", color: "var(--text-muted)" }}>No active polls yet. The organizer will publish one here when it is ready.</div>
            )}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-8">
        <Reveal>
          <div className="theme-surface rounded-[2rem] p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-theme">A little something for everyone</span>
                <h2 className="mt-1 font-editorial text-3xl font-bold sm:text-4xl">Good Food. Great Friends. Better Memories.</h2>
              </div>
              <Link to="/venue" className="inline-flex items-center gap-1 text-xs font-bold text-primary-theme hover:underline">Venue &amp; dining details <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {FOOD_CATEGORIES.map((meal, index) => {
                const Icon = meal.icon;
                return (
                  <motion.div key={meal.title} whileHover={{ y: -4 }} className="rounded-2xl border p-4 text-center" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl text-primary-theme" style={{ background: "var(--surface)" }}><Icon className="h-5 w-5" /></span>
                    <h3 className="mt-3 text-xs font-bold">{meal.title}</h3>
                    <p className="mt-1 text-[10px] leading-relaxed" style={{ color: "var(--text-muted)" }}>{index === 0 ? "Menu to be announced" : "Details to be announced"}</p>
                  </motion.div>
                );
              })}
            </div>
            <p className="mt-4 text-xs" style={{ color: "var(--text-muted)" }}>Menu items are not confirmed yet. The organizer will update the Venue page when details are finalized.</p>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border p-6 sm:p-8" style={{ background: "linear-gradient(135deg, var(--surface), var(--primary-soft))", borderColor: "var(--border)" }}>
            <div className="pointer-events-none absolute -right-8 -top-10 opacity-10"><Trophy className="h-48 w-48" /></div>
            <div className="relative">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-theme"><Award className="h-4 w-4" /> Friendship awards</span>
              <h2 className="mt-1 max-w-2xl font-editorial text-3xl font-bold sm:text-4xl">Celebrate the People Who Made Every Moment Special.</h2>
              <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>Make a light-hearted nomination on the moderated Friendship Wall—include a classmate&apos;s name and a kind reason.</p>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                {["Best Storyteller", "Always Late", "Meme Legend", "Dance Floor Star", "Most Energetic", "Best Dressed", "Friendship Forever"].map((award, index) => (
                  <Link key={award} to={`/memories?nominate=${encodeURIComponent(award)}#friendship-wall-form`} className="group rounded-2xl border p-3 text-center transition-transform hover:-translate-y-1" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                    <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full text-amber-500 transition-transform group-hover:rotate-6" style={{ background: "var(--primary-soft)" }}>{index < 4 ? <Trophy className="h-5 w-5" /> : <Award className="h-5 w-5" />}</span>
                    <span className="mt-2 block text-[10px] font-bold leading-snug">{award}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-8">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-[2rem] bg-slate-950 text-white md:grid-cols-2">
            <div className="p-6 sm:p-9">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-200"><Camera className="h-4 w-4" /> Make a keepsake</span>
              <h2 className="mt-2 font-editorial text-3xl font-bold sm:text-4xl">One Class. One Frame. A Thousand Stories.</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/70">A reunion photo booth service has not been confirmed. Bring your camera, gather your friends for a group photo, and share approved pictures with the class.</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="button" onClick={async () => {
                  try {
                    await navigator.clipboard.writeText("#ReConnect21");
                    showToast("Hashtag copied!");
                  } catch {
                    showToast("Copy is unavailable here. Use #ReConnect21 in your post.");
                  }
                }} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20">
                  #ReConnect21 <Copy className="h-3.5 w-3.5" />
                </button>
                <Link to="/gallery" className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold btn-primary-theme">Share a Photo <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
            </div>
            <div className="relative min-h-[250px] md:min-h-[330px]">
              <img src={heroReunionImg} alt="Classmates gathering at sunset" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 right-4 rounded-2xl border border-white/20 bg-slate-950/35 px-4 py-3 text-right backdrop-blur-md">
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">The class of 2021</div>
                <div className="font-editorial text-lg font-bold">Together, in one frame.</div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-8">
        <Reveal>
          <div className="theme-surface rounded-[2rem] p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-theme">Good to know</span>
                <h2 className="mt-1 font-editorial text-3xl font-bold sm:text-4xl">A Few Quick Answers.</h2>
              </div>
              <Link to="/contact" className="inline-flex items-center gap-1 text-xs font-bold text-primary-theme hover:underline">View All FAQs <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {HOME_FAQS.map((faq, index) => (
                <div key={faq.q} className="py-1">
                  <button type="button" aria-expanded={activeFaq === index} onClick={() => setActiveFaq(activeFaq === index ? null : index)} className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left text-sm font-bold">
                    {faq.q}
                    <ChevronDown className={`h-4 w-4 shrink-0 text-primary-theme transition-transform ${activeFaq === index ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {activeFaq === index && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <p className="max-w-3xl pb-4 pr-8 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1220px] px-4 sm:px-6 mt-10">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2rem] px-6 py-12 text-center text-white shadow-2xl sm:px-12 sm:py-16">
            <img src={heroReunionImg} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
            <div className="absolute inset-0 -z-10" style={{ background: "linear-gradient(110deg, rgba(20,43,89,.94), rgba(103,87,232,.72), rgba(14,165,216,.55))" }} />
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] backdrop-blur-md"><Heart className="h-3.5 w-3.5 text-rose-200" /> ReConnect-21 · Class of 2021</span>
            <h2 className="mx-auto mt-4 max-w-3xl font-editorial text-3xl font-bold leading-tight sm:text-5xl">Years May Pass. Friendships Never Fade.</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-white/80 sm:text-base">Let&apos;s make new memories with the people who made our journey special.</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/rsvp" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#142b59] shadow-lg transition-transform hover:-translate-y-0.5"><CalendarCheck className="h-4 w-4" /> I&apos;m Attending</Link>
              <Link to="/memories" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-md transition-colors hover:bg-white/20"><Heart className="h-4 w-4" /> Explore Memories</Link>
            </div>
          </div>
        </Reveal>
      </section>

      <AnimatePresence>
        {selectedMemory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Preview: ${selectedMemory.title}`}
            onClick={() => setSelectedMemoryId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6"
          >
            <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.97, opacity: 0 }} onClick={(event) => event.stopPropagation()} className="relative w-full max-w-5xl text-center text-white">
              <button type="button" onClick={() => setSelectedMemoryId(null)} aria-label="Close memory preview" className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X className="h-5 w-5" /></button>
              {selectedMemory.type === "video"
                ? <video src={selectedMemory.src} controls autoPlay className="mx-auto max-h-[72vh] max-w-full rounded-2xl bg-black" />
                : <img src={selectedMemory.src} alt={selectedMemory.title} className="mx-auto max-h-[72vh] max-w-full rounded-2xl object-contain" />}
              <h3 className="mt-4 font-editorial text-xl font-bold">{selectedMemory.title}</h3>
              <p className="mt-1 text-xs text-white/65">{selectedMemory.category} · {selectedMemory.subtitle}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => toggleLike(selectedMemory.id)} disabled={likedMediaIds.includes(selectedMemory.id)} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold disabled:opacity-60">
                  <ThumbsUp className="h-4 w-4" /> {selectedMemory.likes || 0}
                </button>
                <button type="button" onClick={() => shareMemory(selectedMemory.title, selectedMemory.src)} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold"><Share2 className="h-4 w-4" /> Share</button>
                <Link to="/gallery" onClick={() => setSelectedMemoryId(null)} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold"><Camera className="h-4 w-4" /> View Gallery</Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <CalendarModal open={calendarOpen} onClose={() => setCalendarOpen(false)} />
      <VenueModal open={venueOpen} onClose={() => setVenueOpen(false)} />
    </div>
  );
}
