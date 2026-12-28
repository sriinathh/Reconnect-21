import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  Download,
  ExternalLink,
  Globe,
  GraduationCap,
  Lock,
  MapPin,
  Navigation,
  Users
} from "lucide-react";
import { downloadIcsFile, getGoogleCalendarUrl } from "../utils/calendar";

const LAT = 17.732042;
const LNG = 78.445503;
const MINI_MAP = `https://www.openstreetmap.org/export/embed.html?bbox=${LNG - 0.012}%2C${LAT - 0.008}%2C${LNG + 0.012}%2C${LAT + 0.008}&layer=mapnik&marker=${LAT}%2C${LNG}`;

export default function Footer() {
  return (
    <footer className="mt-20 pb-10 px-4 sm:px-6">
      <div className="mx-auto max-w-[1220px] space-y-8">
        {/* Bottom CTA Banner */}
        <div
          className="rounded-[28px] px-6 sm:px-10 py-8 sm:py-9 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl text-white"
          style={{ background: "var(--banner-bg)" }}
        >
          <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
            <span className="h-14 w-14 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
              <Users className="h-7 w-7 text-amber-200" />
            </span>
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight">
                Let&apos;s Reconnect!
              </h2>
              <p className="text-white/85 text-sm sm:text-base mt-1">
                Once Classmates, Forever Connected. • Sunday, 17 January 2027
              </p>
            </div>
          </div>

          <Link
            to="/rsvp"
            className="inline-flex items-center gap-2 rounded-full bg-white text-[#064e36] px-6 py-3.5 text-sm font-bold shadow-md hover:scale-[1.03] transition-transform shrink-0"
          >
            <CalendarCheck className="h-4 w-4" />
            I&apos;m Attending
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Multi-column Footer */}
        <div className="theme-surface rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand & Event */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="font-bold text-lg">
                ReConnect<span className="text-primary-theme">-21</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Once Classmates, Forever Connected.
            </p>
            <div className="pt-2 space-y-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-primary-theme shrink-0" />
                <span>Sunday, 17 January 2027</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary-theme shrink-0 mt-0.5" />
                <span>Rock View Farm House, Manoharabad, Telangana, India</span>
              </div>
              <a
                href="mailto:reconnect2021@gmail.com"
                className="block font-semibold text-primary-theme hover:underline break-all"
              >
                reconnect2021@gmail.com
              </a>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={getGoogleCalendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold btn-outline-theme"
              >
                <Calendar className="h-3 w-3 text-primary-theme" />
                Google Calendar
              </a>
              <button
                type="button"
                onClick={() => downloadIcsFile(24)}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold btn-outline-theme cursor-pointer"
              >
                <Download className="h-3 w-3 text-primary-theme" />
                .ics File
              </button>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="font-bold text-sm mb-3">Explore</h3>
            <ul className="space-y-2 text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
              {[
                { to: "/", label: "Home" },
                { to: "/event", label: "Event Plan" },
                { to: "/friends", label: "Friends" },
                { to: "/memories", label: "Memories" },
                { to: "/gallery", label: "Gallery" },
                { to: "/venue", label: "Venue" },
                { to: "/contact", label: "Contact & FAQs" }
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-primary-theme transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Find Our Venue Mini Map */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-bold text-sm">Find Our Venue</h3>
            <div className="w-full h-36 rounded-2xl overflow-hidden border" style={{ borderColor: "var(--border)" }}>
              <iframe
                title="Rock View Farm House Mini Map"
                src={MINI_MAP}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=17.732042%2C78.445503"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold btn-primary-theme"
              >
                <Navigation className="h-3 w-3" />
                Get Directions
              </a>
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=17.732042%2C78.445503"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold btn-outline-theme"
              >
                <ExternalLink className="h-3 w-3 text-primary-theme" />
                Open Google Maps
              </a>
              <a
                href="http://www.rockviewfarm.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold btn-outline-theme"
              >
                <Globe className="h-3 w-3 text-primary-theme" />
                Visit Farmhouse Website
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Credit */}
        <div
          className="pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
        >
          <span>© 2026 ReConnect-21. All rights reserved.</span>

          <div
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-semibold border"
            style={{ background: "var(--surface)", borderColor: "var(--border-strong)", color: "var(--text)" }}
          >
            <span style={{ color: "var(--accent-gold)" }}>✦</span>
            <span>
              Designed &amp; Developed by <strong className="text-primary-theme font-extrabold">Srinath</strong>
            </span>
            <span style={{ color: "var(--accent-gold)" }}>✦</span>
          </div>

          <Link to="/admin" className="inline-flex items-center gap-1 hover:underline font-semibold text-primary-theme">
            <Lock className="h-3 w-3" /> Organizer Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
