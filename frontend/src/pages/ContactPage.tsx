import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronDown, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";
import VenueMap from "../components/VenueMap";

const FAQS = [
  {
    q: "When and where is ReConnect-21?",
    a: "Sunday, 17 January 2027 at Rock View Farm House, Manoharabad, Telangana, India (17.732042, 78.445503). Event start timings are TBD and will be updated by the organizer."
  },
  {
    q: "How do I confirm my attendance?",
    a: "Use the 'Join ReConnect' or 'I'm Attending' button to submit your RSVP. Your private email and phone number remain confidential."
  },
  {
    q: "Can friends share photos and videos?",
    a: "Yes! Click 'Share Your Memories' on the Gallery page. Public submissions are reviewed and approved by the organizer before appearing publicly."
  },
  {
    q: "How do I reach the organizer directly?",
    a: "You can call or WhatsApp +91 9705149936, or use the contact form below."
  }
];

export default function ContactPage() {
  const { settings, showToast } = useReunion();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send message.");
      setSent(true);
      setForm({ name: "", email: "", subject: "", message: "" });
      showToast("Message sent to the organizer!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pt-28 pb-12 mx-auto max-w-[1160px] px-4 sm:px-6 space-y-10">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-theme">
            Get In Touch
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-2">
            Contact &amp; FAQs
          </h1>
          <p className="mt-2 text-sm sm:text-base" style={{ color: "var(--text-secondary)" }}>
            Reach the ReConnect-21 organizing team directly via call, WhatsApp, or message.
          </p>
        </div>
      </Reveal>

      {/* Contact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Reveal>
          <a
            href="tel:+919705149936"
            className="theme-surface rounded-3xl p-6 h-full block hover:-translate-y-1 transition-transform"
          >
            <Phone className="h-6 w-6 text-primary-theme mb-3" />
            <h3 className="font-bold">Call Organizer</h3>
            <p className="text-base font-extrabold text-primary-theme mt-1">+91 9705149936</p>
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>Tap to call</span>
          </a>
        </Reveal>

        <Reveal delay={0.05}>
          <a
            href="https://wa.me/919705149936"
            target="_blank"
            rel="noopener noreferrer"
            className="theme-surface rounded-3xl p-6 h-full block hover:-translate-y-1 transition-transform"
          >
            <MessageCircle className="h-6 w-6 text-emerald-600 mb-3" />
            <h3 className="font-bold">WhatsApp Chat</h3>
            <p className="text-base font-extrabold text-emerald-600 mt-1">+91 9705149936</p>
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>Open WhatsApp</span>
          </a>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="theme-surface rounded-3xl p-6 h-full">
            <Mail className="h-6 w-6 text-primary-theme mb-3" />
            <h3 className="font-bold">Email</h3>
            <p className="text-sm font-semibold mt-1 break-all" style={{ color: "var(--text-secondary)" }}>
              {settings.organizerEmail ? (
                <a href={`mailto:${settings.organizerEmail}`} className="text-primary-theme hover:underline">
                  {settings.organizerEmail}
                </a>
              ) : (
                "Official email will be configured shortly"
              )}
            </p>
          </div>
        </Reveal>
      </div>

      {/* Contact Form + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Reveal>
          <form onSubmit={handleSubmit} className="theme-surface rounded-3xl p-6 sm:p-8 space-y-4 h-full">
            <h2 className="font-editorial text-2xl font-bold">Send a Message</h2>
            {sent && (
              <div className="rounded-2xl p-3 text-xs font-semibold flex items-center gap-2" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
                <CheckCircle2 className="h-4 w-4" />
                Thank you! Your message has been received.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name *"
                className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
                style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
              />
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Your email *"
                className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
                style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
              />
            </div>
            <input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Subject"
              className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
              style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
            />
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Write your message..."
              className="w-full rounded-xl px-4 py-3 text-sm border outline-none"
              style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold btn-primary-theme cursor-pointer"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending..." : "Send Message"}
            </button>
          </form>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="theme-surface rounded-3xl p-6 sm:p-8 h-full space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary-theme" />
              <h2 className="font-editorial text-2xl font-bold">Rock View Farm House</h2>
            </div>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Manoharabad, Telangana, India • <code>17.732042, 78.445503</code>
            </p>
            <VenueMap height={260} />
          </div>
        </Reveal>
      </div>

      {/* FAQs */}
      <Reveal>
        <div className="theme-surface rounded-3xl p-6 sm:p-8">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold mb-5">
            Frequently Asked Questions
          </h2>
          <div className="divide-y" style={{ borderColor: "var(--border)" }}>
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="py-4" style={{ borderColor: "var(--border)" }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-primary-theme transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden text-sm pt-2 leading-relaxed"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {faq.a}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
