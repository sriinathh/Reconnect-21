import React, { useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck, CheckCircle2, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";

export default function RsvpPage() {
  const { submitRsvp, showToast } = useReunion();
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    setSubmitting(true);
    try {
      const saved = await submitRsvp(form);
      setSuccess(saved.name);
      setForm({ name: "", email: "", phone: "", notes: "" });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not submit RSVP.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-16 mx-auto max-w-xl px-4 sm:px-6">
      <Reveal>
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
            ReConnect-21 Registration
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-2">
            I&apos;m Attending!
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
            Sunday, 17 January 2027 • Rock View Farm House, Manoharabad
          </p>
        </div>
      </Reveal>

      {success ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="theme-surface rounded-3xl p-8 text-center space-y-4"
        >
          <div className="h-16 w-16 rounded-full mx-auto flex items-center justify-center" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="font-editorial text-3xl font-bold">You&apos;re Registered, {success}!</h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            We&apos;ve recorded your attendance for ReConnect-21. Your private email and phone are kept strictly confidential for organizer coordination.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/friends" className="rounded-full px-5 py-2.5 text-sm font-bold btn-primary-theme">
              View Friends
            </Link>
            <Link to="/memories" className="rounded-full px-5 py-2.5 text-sm font-bold btn-outline-theme">
              Visit Friendship Wall
            </Link>
          </div>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="theme-surface rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-primary-theme">
            <CalendarCheck className="h-4 w-4" />
            <span>Confirm Your Attendance</span>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Full Name *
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
              placeholder="you@gmail.com"
              className="w-full rounded-xl px-4 py-3 text-sm border outline-none"
              style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Phone Number (Optional)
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
              Friendship Message (Optional)
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Share a quick note or memory for the Class of 2021..."
              className="w-full rounded-xl px-4 py-3 text-sm border outline-none"
              style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold btn-primary-theme cursor-pointer"
          >
            <Heart className="h-4 w-4" />
            {submitting ? "Confirming..." : "Confirm Attendance"}
          </button>
        </form>
      )}
    </div>
  );
}
