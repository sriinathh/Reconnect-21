import React, { useState } from "react";
import { Check, Coins, Copy, QrCode, ShieldAlert, UserCheck } from "lucide-react";
import { useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";
import { apiUrl } from "../services/api";

const fmtINR = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function ContributionPage() {
  const {
    settings,
    expectedCount,
    expectedCollection,
    verifiedCollected,
    pendingAmount,
    paidAttendees,
    submitRsvp,
    showToast
  } = useReunion();

  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const pct = expectedCollection > 0 ? Math.min(100, Math.round((verifiedCollected / expectedCollection) * 100)) : 0;

  const handleCopyUpi = async () => {
    if (!settings.upiId) return;
    try {
      await navigator.clipboard.writeText(settings.upiId);
      setCopied(true);
      showToast(`Copied UPI ID: ${settings.upiId}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Copy the UPI ID manually.");
    }
  };

  const handleRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    setSubmitting(true);
    try {
      await submitRsvp(form);
      setForm({ name: "", email: "", phone: "", notes: "" });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not submit RSVP.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-10 mx-auto max-w-[1220px] px-4 sm:px-6 space-y-8">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
            RSVP &amp; Contribution
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-2">
            Confirm Your Spot
          </h1>
          <p className="mt-2 text-sm sm:text-base" style={{ color: "var(--text-secondary)" }}>
            Contribution is {fmtINR(settings.contributionPerPerson)} per person. Only organizer-verified payments count as collected.
          </p>
        </div>
      </Reveal>

      {/* Progress Overview */}
      <Reveal delay={0.05}>
        <div className="theme-surface rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <Coins className="h-5 w-5 text-primary-theme" />
              <h2 className="font-bold text-xl">Reunion Contribution Progress</h2>
            </div>
            <div className="text-base font-extrabold">
              {fmtINR(verifiedCollected)}{" "}
              <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>
                / {fmtINR(expectedCollection)}
              </span>
            </div>
          </div>

          <div className="h-4 rounded-full overflow-hidden" style={{ background: "var(--primary-soft)" }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                background: "linear-gradient(90deg, var(--primary) 0%, #22c55e 65%, var(--accent-gold) 100%)"
              }}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { label: "Expected Friends", val: expectedCount },
              { label: "Expected Collection", val: fmtINR(expectedCollection) },
              { label: "Verified Collected", val: fmtINR(verifiedCollected) },
              { label: "Pending Amount", val: fmtINR(pendingAmount) },
              { label: "Paid / Unpaid", val: `${paidAttendees.length} / ${Math.max(0, expectedCount - paidAttendees.length)}` }
            ].map((k) => (
              <div key={k.label} className="rounded-2xl p-4 border text-center" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
                <div className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>{k.label}</div>
                <div className="text-lg font-extrabold mt-1">{k.val}</div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Payment Instructions + RSVP Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="rsvp">
        {/* Payment Card */}
        <Reveal>
          <div className="theme-surface rounded-3xl p-6 sm:p-8 h-full space-y-5">
            <h2 className="font-bold text-xl">Official Payment Details</h2>

            <div className="rounded-2xl p-5 border flex flex-col sm:flex-row items-center gap-5" style={{ background: "var(--bg-soft)", borderColor: "var(--border)" }}>
              {/* Show real uploaded organizer QR image only — never generate a fake QR */}
              {settings.upiQrImage ? (
                <img
                  src={apiUrl(settings.upiQrImage)}
                  alt="Official ReConnect-21 UPI QR"
                  className="h-36 w-36 rounded-2xl object-cover border shrink-0 bg-white"
                  style={{ borderColor: "var(--border-strong)" }}
                />
              ) : (
                <div
                  className="h-36 w-36 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center p-3 shrink-0"
                  style={{ borderColor: "var(--border-strong)", background: "var(--surface)" }}
                >
                  <QrCode className="h-10 w-10 text-primary-theme opacity-70" />
                  <span className="text-[11px] font-semibold mt-2" style={{ color: "var(--text-muted)" }}>
                    Official organizer QR pending upload
                  </span>
                </div>
              )}

              <div className="space-y-3 w-full">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                    Contribution Amount
                  </div>
                  <div className="text-3xl font-extrabold text-primary-theme">
                    {fmtINR(settings.contributionPerPerson)}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                    UPI ID
                  </div>
                  {settings.upiId ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                      <code className="text-sm font-bold">{settings.upiId}</code>
                      <button type="button" onClick={handleCopyUpi} className="text-primary-theme cursor-pointer">
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                      To be shared by organizer before payment collection.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {settings.upiNote}
            </div>

            <div
              className="rounded-2xl p-4 border flex items-start gap-3 text-xs leading-relaxed"
              style={{
                background: "rgba(217, 119, 6, 0.1)",
                borderColor: "rgba(217, 119, 6, 0.3)",
                color: "var(--text)"
              }}
            >
              <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Manual Verification Notice:</strong> Payments are never confirmed automatically from screenshots. The organizer verifies bank/UPI credit manually before marking a classmate as <em>Paid</em>.
              </div>
            </div>
          </div>
        </Reveal>

        {/* RSVP Form */}
        <Reveal delay={0.08}>
          <form onSubmit={handleRsvp} className="theme-surface rounded-3xl p-6 sm:p-8 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <UserCheck className="h-5 w-5 text-primary-theme" />
                <h2 className="font-bold text-xl">RSVP Confirmation</h2>
              </div>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Your email &amp; phone are stored privately for organizer coordination and never shown publicly.
              </p>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  Friend Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl px-4 py-3 text-sm border outline-none"
                  style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl px-4 py-3 text-sm border outline-none"
                  style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 ..."
                  className="w-full rounded-xl px-4 py-3 text-sm border outline-none"
                  style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  Notes (Food preference / song request)
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional note for the organizer..."
                  className="w-full rounded-xl px-4 py-3 text-sm border outline-none"
                  style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full rounded-full py-3.5 text-sm font-bold btn-primary-theme cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Submitting RSVP..." : "Confirm My Attendance"}
            </button>
          </form>
        </Reveal>
      </div>
    </div>
  );
}
