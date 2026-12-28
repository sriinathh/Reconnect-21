import React from "react";
import { ArrowRight, Calendar, CalendarCheck, CheckCircle2, Clock3, ExternalLink, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import venueFarmhouseImg from "../assets/venue-farmhouse.jpg";
import heroReunionImg from "../assets/hero-reunion.jpg";
import { CONFIGURABLE_TIMELINE, useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";
import ReunionTimeline from "../components/ReunionTimeline";
import CountdownCard from "../components/CountdownCard";
import VenueMap from "../components/VenueMap";

export default function EventPage() {
  const { settings } = useReunion();

  return (
    <div className="pt-24 sm:pt-28 pb-10 mx-auto max-w-[1260px] px-4 sm:px-6 space-y-8">
      <Reveal>
        <section className="relative isolate min-h-[400px] sm:min-h-[450px] overflow-hidden rounded-[2rem] border shadow-2xl" style={{ borderColor: "var(--border)" }}>
          <img
            src={heroReunionImg}
            alt="Warm sunset light at the Class of 2021 reunion venue"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
            loading="eager"
          />
          <div className="absolute inset-0 -z-10" style={{ background: "linear-gradient(100deg, rgba(8, 18, 38, .92) 0%, rgba(12, 31, 65, .78) 48%, rgba(20, 43, 89, .22) 100%)" }} />
          <div className="flex min-h-[400px] sm:min-h-[450px] flex-col justify-center p-6 sm:p-10 lg:p-14 text-white">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.18em] backdrop-blur-md">
              <Calendar className="h-3.5 w-3.5 text-cyan-200" />
              Class of 2021 · Reunion details
            </div>
            <h1 className="mt-5 max-w-3xl font-editorial text-4xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl">
              The day we find<br className="hidden sm:block" /> our way back.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              An old friendship, a familiar laugh, and a whole day together again. Here&apos;s what&apos;s confirmed so far.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/rsvp" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#142b59] shadow-lg transition-transform hover:-translate-y-0.5">
                <CalendarCheck className="h-4 w-4" /> I&apos;m Attending
              </Link>
              <a href="#event-schedule" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20">
                Explore the plan <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="absolute bottom-5 right-5 hidden rounded-2xl border border-white/20 bg-slate-950/30 px-4 py-3 text-right text-white shadow-xl backdrop-blur-lg md:block">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/65">Save the date</div>
            <div className="mt-1 font-editorial text-xl font-bold">{settings.eventDateDisplay || "Sunday, 17 January 2027"}</div>
          </div>
        </section>
      </Reveal>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Date", value: settings.eventDateDisplay || "Sunday, 17 January 2027", icon: Calendar },
          { label: "Start time", value: settings.eventTimeDisplay || "To Be Finalized", icon: Clock3 },
          { label: "Meet us at", value: settings.farmhouseName, icon: MapPin }
        ].map((detail) => {
          const Icon = detail.icon;
          return (
            <div key={detail.label} className="theme-surface rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-primary-theme" style={{ background: "var(--primary-soft)" }}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{detail.label}</div>
                <div className="mt-0.5 truncate text-sm font-bold sm:text-base">{detail.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Reveal id="event-schedule" className="lg:col-span-8">
          <div className="theme-surface rounded-3xl p-6 sm:p-8 h-full">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl text-primary-theme" style={{ background: "var(--primary-soft)" }}>
                  <Calendar className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-editorial text-xl font-bold sm:text-2xl">The Reunion Flow</h2>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>A shared outline · exact timings to be confirmed</p>
                </div>
              </div>
              <span className="rounded-full border px-3 py-1.5 text-[11px] font-bold" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>TIMES TBD</span>
            </div>
            <ReunionTimeline items={CONFIGURABLE_TIMELINE} />
          </div>
        </Reveal>
        <Reveal delay={0.08} className="lg:col-span-4">
          <CountdownCard eventDateISO={settings.eventDateISO} />
        </Reveal>
      </div>

      <Reveal id="venue">
        <div className="theme-surface rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <div className="aspect-[16/11] lg:aspect-auto">
            <img
              src={venueFarmhouseImg}
              alt={settings.farmhouseName}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-7 sm:p-10 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary-theme">
                Farmhouse Venue
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold mt-2">
                {settings.farmhouseName}
              </h2>
              <p className="mt-2 text-sm flex items-start gap-2" style={{ color: "var(--text-secondary)" }}>
                <MapPin className="h-4 w-4 text-primary-theme shrink-0 mt-0.5" />
                <span>{settings.farmhouseAddress}</span>
              </p>

              <div className="mt-6">
                <div className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                  Confirmed Facilities
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(settings.facilities || []).map((fac) => (
                    <div
                      key={fac}
                      className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium border"
                      style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}
                    >
                      <CheckCircle2 className="h-4 w-4 text-primary-theme shrink-0" />
                      <span>{fac}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {settings.googleMapsUrl ? (
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold btn-primary-theme w-fit"
              >
                Open in Google Maps <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              <p className="mt-7 text-xs" style={{ color: "var(--text-muted)" }}>
                Google Maps navigation link will appear once the organizer finalizes the exact venue address.
              </p>
            )}
          </div>
        </div>
      </Reveal>

      <Reveal>
        <div className="theme-surface rounded-3xl p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-theme">Make your way here</span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold">Find Rock View Farm House</h2>
            </div>
            <a href={settings.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme">
              Open directions <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <VenueMap height={360} />
        </div>
      </Reveal>
    </div>
  );
}
