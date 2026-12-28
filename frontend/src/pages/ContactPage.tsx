import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send
} from "lucide-react";
import { useReunion } from "../contexts/ReunionContext";
import { Reveal } from "../components/MotionPrimitives";
import VenueMap from "../components/VenueMap";

const ORGANIZER_EMAIL = "reconnect2021@gmail.com";
const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const FAQS = [
  {
    q: "When and where is ReConnect-21?",
    a: "Sunday, 17 January 2027 at Rock View Farm House, Manoharabad, Telangana, India (17.732042, 78.445503). Event start timings are TBD and will be updated by the organizer."
  },
  {
    q: "How do I confirm my attendance?",
    a: "Click 'Join ReConnect' or 'I'm Attending' to submit your RSVP with your name and email. Your private contact details are never displayed publicly."
  },
  {
    q: "Can friends share photos and videos?",
    a: "Yes! Visit the Gallery page and click 'Share Your Memories' to upload photos or videos. Submissions are reviewed by the organizer before going live."
  },
  {
    q: "How do I reach the organizer directly?",
    a: "You can call or WhatsApp +91 9705149936, email reconnect2021@gmail.com, or submit the contact form below."
  },
  {
    q: "Can I bring a guest?",
    a: "Please reach out to the organizer directly via WhatsApp or email before confirming additional guests so headcount can be planned smoothly."
  },
  {
    q: "What should I bring to the reunion?",
    a: "Just your energy, great stories, old school photographs if you have them, and comfortable outdoor attire for the farmhouse lawn and bonfire evening."
  },
  {
    q: "How can I submit my memories?",
    a: "You can share written wishes and memories on the Digital Friendship Wall (/memories) or upload photos & videos in the Gallery (/gallery)."
  },
  {
    q: "Who can access the uploaded photos?",
    a: "Only organizer-approved photos and videos are displayed on the public Gallery page. Pending submissions stay private in the organizer dashboard."
  }
];

export default function ContactPage() {
  const { settings, showToast } = useReunion();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sentMessage, setSentMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const displayEmail =
    settings.organizerEmail && settings.organizerEmail !== "organizer@example.com"
      ? settings.organizerEmail
      : ORGANIZER_EMAIL;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(displayEmail);
      setCopiedEmail(true);
      showToast(`Copied ${displayEmail}`);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast("Please copy the email manually.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSentMessage("");
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setErrorMsg("Please fill in your name, email address, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) {
        throw new Error("Contact service is offline right now. Please email reconnect2021@gmail.com or WhatsApp +91 9705149936.");
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send message.");
      setSentMessage(data.emailDelivered
        ? "Your message was saved and an email notification was delivered to the organizer."
        : "Your message was saved for the organizer, but the email notification could not be delivered. You can also email reconnect2021@gmail.com directly.");
      setForm({ name: "", email: "", subject: "", message: "" });
      showToast(data.emailDelivered ? "Message delivered to the organizer." : "Message saved; email delivery is unavailable.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to send message.";
      setErrorMsg(msg);
      showToast(msg);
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
            Reach the ReConnect-21 organizing team directly via call, WhatsApp, email, or the message form below.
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
            <span className="h-11 w-11 rounded-2xl flex items-center justify-center mb-3" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
              <Phone className="h-5 w-5" />
            </span>
            <h3 className="font-bold">Call Organizer</h3>
            <p className="text-base font-extrabold text-primary-theme mt-1">+91 9705149936</p>
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>Tap to call directly</span>
          </a>
        </Reveal>

        <Reveal delay={0.05}>
          <a
            href="https://wa.me/919705149936"
            target="_blank"
            rel="noopener noreferrer"
            className="theme-surface rounded-3xl p-6 h-full block hover:-translate-y-1 transition-transform"
          >
            <span className="h-11 w-11 rounded-2xl flex items-center justify-center mb-3 bg-emerald-500/15 text-emerald-600">
              <MessageCircle className="h-5 w-5" />
            </span>
            <h3 className="font-bold">WhatsApp Organizer</h3>
            <p className="text-base font-extrabold text-emerald-600 mt-1">+91 9705149936</p>
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>Open WhatsApp chat</span>
          </a>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="theme-surface rounded-3xl p-6 h-full flex flex-col justify-between">
            <div>
              <span className="h-11 w-11 rounded-2xl flex items-center justify-center mb-3" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
                <Mail className="h-5 w-5" />
              </span>
              <h3 className="font-bold">Email Organizer</h3>
              <a
                href={`mailto:${displayEmail}`}
                className="block text-sm font-extrabold text-primary-theme mt-1 break-all hover:underline"
              >
                {displayEmail}
              </a>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="mt-3 w-fit inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold btn-outline-theme cursor-pointer"
            >
              {copiedEmail ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3 text-primary-theme" />}
              {copiedEmail ? "Copied!" : "Copy Email"}
            </button>
          </div>
        </Reveal>
      </div>

      {/* Contact Form + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Reveal>
          <form onSubmit={handleSubmit} className="theme-surface rounded-3xl p-6 sm:p-8 space-y-4 h-full">
            <h2 className="font-editorial text-2xl font-bold">Send a Message</h2>

            {sentMessage && (
              <div className="rounded-2xl p-3 text-xs font-semibold flex items-center gap-2" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {sentMessage}
              </div>
            )}
            {errorMsg && (
              <div className="rounded-2xl p-3 text-xs font-semibold text-rose-600 border border-rose-400/30 bg-rose-500/10">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full Name *"
                className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
                style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
              />
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email Address *"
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
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold btn-primary-theme cursor-pointer disabled:opacity-60"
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
              Manoharabad, Telangana, India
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
