import React, { useState } from "react";
import { CheckCircle2, Coffee, Flame, MapPin, UtensilsCrossed } from "lucide-react";
import venueFarmhouseImg from "../assets/venue-farmhouse.jpg";
import heroReunionImg from "../assets/hero-reunion.jpg";
import { Reveal } from "../components/MotionPrimitives";
import VenueMap from "../components/VenueMap";

const FOOD_CATEGORIES = [
  { key: "All", label: "All" },
  { key: "Breakfast", label: "Breakfast" },
  { key: "Morning Snacks", label: "Morning Snacks" },
  { key: "Lunch", label: "Lunch" },
  { key: "Drinks", label: "Drinks" },
  { key: "Evening Snacks", label: "Evening Snacks" },
  { key: "Dinner", label: "Dinner" }
];

const MENU_PLACEHOLDERS = [
  { category: "Breakfast", title: "Morning Welcome Breakfast", desc: "Menu to be finalized by organizer.", icon: Coffee },
  { category: "Morning Snacks", title: "Light Bites & Tea", desc: "Menu to be finalized by organizer.", icon: Coffee },
  { category: "Lunch", title: "Reunion Feast Lunch", desc: "Menu to be finalized by organizer.", icon: UtensilsCrossed },
  { category: "Drinks", title: "Mocktails & Refreshments", desc: "Menu to be finalized by organizer.", icon: Coffee },
  { category: "Evening Snacks", title: "Golden Hour Chai & Snacks", desc: "Menu to be finalized by organizer.", icon: Flame },
  { category: "Dinner", title: "Bonfire Night Dinner", desc: "Menu to be finalized by organizer.", icon: UtensilsCrossed }
];

export default function VenuePage() {
  const [foodFilter, setFoodFilter] = useState("All");
  const visibleMenu = MENU_PLACEHOLDERS.filter(
    (m) => foodFilter === "All" || m.category === foodFilter
  );

  return (
    <div className="pt-28 pb-12 mx-auto max-w-[1220px] px-4 sm:px-6 space-y-10">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
            Farmhouse Experience
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-2">
            Rock View Farm House
          </h1>
          <p className="mt-2 text-sm sm:text-base inline-flex items-center gap-1.5" style={{ color: "var(--text-secondary)" }}>
            <MapPin className="h-4 w-4 text-primary-theme" />
            Manoharabad, Telangana, India
          </p>
        </div>
      </Reveal>

      {/* Venue Photo Showcase */}
      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 rounded-3xl overflow-hidden aspect-[16/9] shadow-lg">
            <img src={venueFarmhouseImg} alt="Rock View Farm House twilight view" className="w-full h-full object-cover" />
          </div>
          <div className="rounded-3xl overflow-hidden aspect-[16/9] md:aspect-auto shadow-lg">
            <img src={heroReunionImg} alt="Outdoor lawn atmosphere at sunset" className="w-full h-full object-cover" />
          </div>
        </div>
      </Reveal>

      {/* Interactive Map & Facilities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Reveal className="lg:col-span-8">
          <div className="theme-surface rounded-3xl p-6 sm:p-7">
            <h2 className="font-editorial text-2xl font-bold mb-4">Interactive Map &amp; Directions</h2>
            <VenueMap height={340} />
          </div>
        </Reveal>
        <Reveal delay={0.06} className="lg:col-span-4">
          <div className="theme-surface rounded-3xl p-6 sm:p-7 h-full space-y-4">
            <h2 className="font-editorial text-2xl font-bold">Venue Information</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              A serene farmhouse setting in Manoharabad chosen for our Class of 2021 reunion. Only organizer-confirmed facilities are marked finalized.
            </p>
            <div className="grid grid-cols-1 gap-2 pt-1">
              {[
                "Spacious Outdoor Lawn",
                "Seating & Gathering Area",
                "Parking Information (Confirming)",
                "Location: Manoharabad, Telangana",
                "Venue Facilities (Confirming)",
                "Important Instructions (Shared prior to event)"
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold border" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                  <CheckCircle2 className="h-4 w-4 text-primary-theme shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      {/* Food & Refreshments */}
      <Reveal>
        <div className="theme-surface rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary-theme">
                Food &amp; Refreshments
              </span>
              <h2 className="font-editorial text-3xl font-bold mt-1">Reunion Dining Plan</h2>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Tentative menu slots — finalized dishes will be updated by the organizer.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {FOOD_CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setFoodFilter(c.key)}
                className="rounded-full px-3.5 py-1.5 text-xs font-bold border cursor-pointer"
                style={{
                  background: foodFilter === c.key ? "var(--primary)" : "var(--bg-soft)",
                  color: foodFilter === c.key ? "var(--primary-contrast)" : "var(--text-secondary)",
                  borderColor: foodFilter === c.key ? "var(--primary)" : "var(--border)"
                }}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.category}
                  className="rounded-2xl p-5 border flex items-start gap-3.5"
                  style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}
                >
                  <span
                    className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-primary-theme">
                      {item.category}
                    </div>
                    <h3 className="font-bold text-sm mt-0.5">{item.title}</h3>
                    <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
