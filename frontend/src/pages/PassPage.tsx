import React, { useState } from "react";
import { CheckCircle2, GraduationCap, Printer, QrCode, Search } from "lucide-react";
import { Reveal } from "../components/MotionPrimitives";
import { apiUrl } from "../services/api";

interface VerifiedPass {
  valid: boolean;
  passCode: string;
  name: string;
  status: string;
  eventName: string;
  eventDate: string;
  venue: string;
}

export default function PassPage() {
  const [code, setCode] = useState("");
  const [pass, setPass] = useState<VerifiedPass | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError("");
    setPass(null);
    try {
      const res = await fetch(apiUrl(`/api/passes/${encodeURIComponent(code.trim().toUpperCase())}`));
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Pass not found.");
      setPass(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify pass.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-16 mx-auto max-w-xl px-4 sm:px-6 space-y-8">
      <Reveal>
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
            Digital Reunion Pass
          </span>
          <h1 className="font-editorial text-4xl font-bold mt-2">Verify Your Pass</h1>
          <p className="text-sm mt-2" style={{ color: "var(--text-secondary)" }}>
            Enter your server-generated Pass ID (e.g. <code>RC21-A1B2C3</code>) from the organizer. Private info is never encoded in passes.
          </p>
        </div>
      </Reveal>

      <form onSubmit={handleLookup} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter Pass ID..."
            className="w-full rounded-full pl-10 pr-4 py-3 text-sm border outline-none uppercase"
            style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
          />
        </div>
        <button type="submit" disabled={loading} className="rounded-full px-6 py-3 text-sm font-bold btn-primary-theme cursor-pointer">
          {loading ? "Checking..." : "Verify"}
        </button>
      </form>

      {error && (
        <div className="rounded-2xl p-4 text-sm text-center font-semibold text-rose-600 border border-rose-300/40 bg-rose-500/10">
          {error}
        </div>
      )}

      {pass && (
        <div className="rounded-3xl overflow-hidden shadow-2xl border" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          <div className="p-6 text-white flex items-center justify-between" style={{ background: "linear-gradient(120deg,#064e36,#087a45)" }}>
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-7 w-7 text-amber-200" />
              <div>
                <div className="font-bold text-lg leading-tight">ReConnect-21</div>
                <div className="text-[11px] text-emerald-100">Official Digital Pass</div>
              </div>
            </div>
            <span className="font-mono text-xs font-bold bg-white/15 px-3 py-1 rounded-full">{pass.passCode}</span>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] uppercase font-bold" style={{ color: "var(--text-muted)" }}>Classmate</div>
                <div className="font-editorial text-2xl font-bold">{pass.name}</div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
                <CheckCircle2 className="h-3.5 w-3.5" /> {pass.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-3 border-t" style={{ borderColor: "var(--border)" }}>
              <div><strong className="block" style={{ color: "var(--text-muted)" }}>Date</strong>{pass.eventDate}</div>
              <div><strong className="block" style={{ color: "var(--text-muted)" }}>Venue</strong>{pass.venue}</div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                <QrCode className="h-6 w-6 text-primary-theme" />
                <span>Verified ID only • No private data</span>
              </div>
              <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold btn-outline-theme cursor-pointer">
                <Printer className="h-3.5 w-3.5" /> Print / Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
