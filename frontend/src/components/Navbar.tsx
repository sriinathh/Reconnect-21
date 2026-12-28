import React, { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  CalendarDays,
  Camera,
  GraduationCap,
  Images,
  Mail,
  MapPinned,
  Menu,
  Sparkles,
  Users,
  X
} from "lucide-react";
import ThemeSwitcher from "./ThemeSwitcher";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Sparkles },
  { to: "/event", label: "Event", icon: CalendarDays },
  { to: "/friends", label: "Friends", icon: Users },
  { to: "/memories", label: "Memories", icon: Sparkles },
  { to: "/gallery", label: "Gallery", icon: Images },
  { to: "/venue", label: "Venue", icon: MapPinned },
  { to: "/contact", label: "Contact", icon: Mail }
];

export default function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-5 pt-3">
      <div
        className={`mx-auto max-w-[1260px] rounded-full px-4 sm:px-6 h-16 flex items-center justify-between transition-all duration-300 ${
          scrolled ? "theme-surface-elevated" : "backdrop-blur-md border"
        }`}
        style={
          scrolled
            ? undefined
            : {
                background: "color-mix(in srgb, var(--surface) 76%, transparent)",
                borderColor: "var(--border)"
              }
        }
      >
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span
            className="h-10 w-10 rounded-2xl flex items-center justify-center text-white shadow-md"
            style={{ background: "linear-gradient(135deg, var(--primary), var(--accent-purple))" }}
          >
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="font-extrabold text-sm sm:text-lg tracking-tight" style={{ color: "var(--text)" }}>
            ReConnect<span className="text-primary-theme">-21</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className="relative px-3.5 py-2 text-sm font-medium rounded-full transition-colors"
              style={({ isActive }) => ({
                color: isActive ? "var(--primary)" : "var(--text-secondary)"
              })}
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute left-3.5 right-3.5 bottom-1 h-0.5 rounded-full"
                      style={{ background: "var(--primary)" }}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <Link
            to="/rsvp"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold btn-primary-theme shadow-sm"
          >
            <CalendarCheck className="h-4 w-4" />
            Join ReConnect
          </Link>
          <button
            type="button"
            className="lg:hidden h-10 w-10 rounded-full flex items-center justify-center border cursor-pointer"
            style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.nav
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 330, damping: 32 }}
              onClick={(event) => event.stopPropagation()}
              className="theme-surface-elevated flex h-full w-[min(88vw,22rem)] flex-col overflow-y-auto rounded-l-[2rem] p-5 shadow-2xl"
              aria-label="Mobile navigation"
            >
              <div className="mb-6 flex items-center justify-between gap-3 border-b pb-5" style={{ borderColor: "var(--border)" }}>
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.18em] text-primary-theme">Explore</div>
                  <div className="mt-1 font-editorial text-2xl font-bold" style={{ color: "var(--text)" }}>ReConnect-21</div>
                </div>
                <div className="flex items-center gap-2">
                  <ThemeSwitcher />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="flex h-11 w-11 items-center justify-center rounded-full border"
                    style={{ borderColor: "var(--border)", color: "var(--text)" }}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/"}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-12 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors"
                      style={({ isActive }) => ({
                        background: isActive ? "var(--primary-soft)" : "transparent",
                        color: isActive ? "var(--primary)" : "var(--text)"
                      })}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>
              <div className="mt-auto pt-6">
                <Link
                  to="/rsvp"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold btn-primary-theme shadow-lg"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Join ReConnect
                </Link>
                <p className="mt-4 text-center text-xs" style={{ color: "var(--text-muted)" }}>Once Classmates, Forever Connected.</p>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
