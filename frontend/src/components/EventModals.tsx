import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Download, ExternalLink, MapPin, X } from "lucide-react";
import { downloadIcsFile, getGoogleCalendarUrl } from "../utils/calendar";
import VenueMap from "./VenueMap";

export function CalendarModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [reminderHours, setReminderHours] = useState(24);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="theme-surface-elevated w-full max-w-md rounded-3xl p-6 sm:p-7 relative"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 h-9 w-9 rounded-full flex items-center justify-center border cursor-pointer"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="h-12 w-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
              <Calendar className="h-6 w-6" />
            </div>

            <h3 className="font-editorial text-2xl font-bold">Save the Reunion Date</h3>
            <p className="text-sm font-semibold text-primary-theme mt-1">
              Sunday, 17 January 2027
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
              ReConnect-21 Friends Meetup • Rock View Farm House, Manoharabad, Telangana
            </p>

            <div className="mt-5">
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-muted)" }}>
                Reminder Notification (.ics file)
              </label>
              <select
                value={reminderHours}
                onChange={(e) => setReminderHours(Number(e.target.value))}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none"
                style={{ background: "var(--bg-soft)", borderColor: "var(--border)", color: "var(--text)" }}
              >
                <option value={24}>1 day before</option>
                <option value={48}>2 days before</option>
                <option value={168}>1 week before</option>
                <option value={3}>3 hours before</option>
              </select>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={getGoogleCalendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-bold btn-primary-theme"
              >
                <ExternalLink className="h-4 w-4" />
                Add to Google Calendar
              </a>
              <button
                type="button"
                onClick={() => downloadIcsFile(reminderHours)}
                className="inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-bold btn-outline-theme cursor-pointer"
              >
                <Download className="h-4 w-4 text-primary-theme" />
                Download .ics (Apple / Outlook / Mobile)
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function VenueModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="theme-surface-elevated w-full max-w-2xl rounded-3xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close venue modal"
              className="absolute top-4 right-4 h-9 w-9 rounded-full flex items-center justify-center border cursor-pointer"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 mb-4 pr-10">
              <div className="h-11 w-11 rounded-2xl flex items-center justify-center shrink-0" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-editorial text-2xl font-bold leading-tight">Rock View Farm House</h3>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  Manoharabad, Telangana, India
                </p>
              </div>
            </div>

            <VenueMap height={280} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
