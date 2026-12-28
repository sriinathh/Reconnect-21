import React from "react";
import { Calendar, CheckCircle2, ExternalLink, MapPin } from "lucide-react";
import venueFarmhouseImg from "../assets/venue-farmhouse.jpg";
import { CONFIGURABLE_TIMELINE, useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";
import ReunionTimeline from "../components/ReunionTimeline";
import CountdownCard from "../components/CountdownCard";
import VenueMap from "../components/VenueMap";

export default function EventPage() {
  const { settings } = useReunion();

  return (
    <div className="pt-28 pb-10 mx-auto max-w-[1220px] px-4 sm:px-6 space-y-8">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
            Event Details &amp; Schedule
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-2">
            The Reunion Plan
          </h1>
          <p className="mt-3 text-sm sm:text-base" style={{ color: "var(--text-secondary)" }}>
            Everything confirmed so far for our Class of 2021 Farmhouse Reunion. Unconfirmed timings remain editable by the organizer.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Reveal className="lg:col-span-8">
          <div className="theme-surface rounded-3xl p-6 sm:p-8 h-full">
            <div className="flex items-center gap-2.5 mb-6">
              <Calendar className="h-5 w-5 text-primary-theme" />
              <h2 className="font-bold text-xl">Configurable Schedule Timeline</h2>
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
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold mb-4">
            Find Rock View Farm House
          </h2>
          <VenueMap height={360} />
        </div>
      </Reveal>
    </div>
  );
}
