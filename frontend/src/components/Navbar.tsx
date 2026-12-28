import React, { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, GraduationCap, Menu, X } from "lucide-react";
import ThemeSwitcher from "./ThemeSwitcher";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/event", label: "Event" },
  { to: "/friends", label: "Friends" },
  { to: "/memories", label: "Memories" },
  { to: "/gallery", label: "Gallery" },
  { to: "/venue", label: "Venue" },
  { to: "/contact", label: "Contact" }
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
            className="h-9 w-9 rounded-xl flex items-center justify-center shadow-sm"
            style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
          >
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="font-bold text-base sm:text-lg tracking-tight" style={{ color: "var(--text)" }}>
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
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="theme-surface-elevated lg:hidden mx-auto max-w-[1260px] mt-2 rounded-3xl p-4 flex flex-col gap-1"
            aria-label="Mobile navigation"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-semibold transition-colors"
                style={({ isActive }) => ({
                  background: isActive ? "var(--primary-soft)" : "transparent",
                  color: isActive ? "var(--primary)" : "var(--text)"
                })}
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/rsvp"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold btn-primary-theme"
            >
              <CalendarCheck className="h-4 w-4" />
              Join ReConnect
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
