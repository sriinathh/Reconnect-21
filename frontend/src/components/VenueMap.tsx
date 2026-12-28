import React, { useState } from "react";
import { Check, Copy, ExternalLink, Globe, MapPin, Navigation } from "lucide-react";

const LAT = 17.732042;
const LNG = 78.445503;
const COORDS = `${LAT}, ${LNG}`;
const OSM_EMBED_URL = `https://www.openstreetmap.org/export/embed.html?bbox=${LNG - 0.015}%2C${LAT - 0.01}%2C${LNG + 0.015}%2C${LAT + 0.01}&layer=mapnik&marker=${LAT}%2C${LNG}`;
const GOOGLE_DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=17.732042%2C78.445503";
const BING_MAPS = "https://www.bing.com/maps?cp=17.732042~78.445503&lvl=15";
const VENUE_WEBSITE = "http://www.rockviewfarm.in";

export default function VenueMap({ height = 320 }: { height?: number }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCoords = async () => {
    try {
      await navigator.clipboard.writeText(COORDS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div
        className="w-full overflow-hidden rounded-2xl border shadow-sm"
        style={{ height, borderColor: "var(--border)", background: "var(--bg-soft)" }}
      >
        <iframe
          title="Rock View Farm House Map Location"
          src={OSM_EMBED_URL}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={GOOGLE_DIRECTIONS}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-primary-theme"
        >
          <Navigation className="h-3.5 w-3.5" />
          Get Directions
        </a>
        <a
          href={GOOGLE_DIRECTIONS}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme"
        >
          <MapPin className="h-3.5 w-3.5 text-primary-theme" />
          Open Google Maps
        </a>
        <a
          href={BING_MAPS}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme"
        >
          <ExternalLink className="h-3.5 w-3.5 text-primary-theme" />
          Bing Maps
        </a>
        <a
          href={VENUE_WEBSITE}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme"
        >
          <Globe className="h-3.5 w-3.5 text-primary-theme" />
          Visit Farmhouse Website
        </a>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
        <span>
          Exact coordinates: <code>{COORDS}</code> • Manoharabad, Telangana, India
        </span>
        <button
          type="button"
          onClick={handleCopyCoords}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold border cursor-pointer hover:border-emerald-600 transition-colors"
          style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
        >
          {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3 text-primary-theme" />}
          {copied ? "Copied!" : "Copy Coordinates"}
        </button>
      </div>
    </div>
  );
}
