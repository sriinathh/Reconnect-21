import React, { Suspense, lazy, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { useReunion } from "./contexts/ReunionContext";

// Route-level code splitting for fast mobile loading
const HomePage = lazy(() => import("./pages/HomePage"));
const EventPage = lazy(() => import("./pages/EventPage"));
const AttendeesPage = lazy(() => import("./pages/AttendeesPage"));
const ContributionPage = lazy(() => import("./pages/ContributionPage"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const MemoriesPage = lazy(() => import("./pages/MemoriesPage"));
const VenuePage = lazy(() => import("./pages/VenuePage"));
const RsvpPage = lazy(() => import("./pages/RsvpPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const PassPage = lazy(() => import("./pages/PassPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));

const PAGE_TITLES: Record<string, string> = {
  "/": "ReConnect-21 — Once Classmates, Forever Connected.",
  "/event": "Event Plan & Countdown | ReConnect-21",
  "/friends": "Friends Directory | ReConnect-21",
  "/attendees": "Friends Directory | ReConnect-21",
  "/memories": "Memories & Friendship Hub | ReConnect-21",
  "/gallery": "Photos & Videos Gallery | ReConnect-21",
  "/venue": "Rock View Farm House | ReConnect-21",
  "/rsvp": "Confirm Attendance | ReConnect-21",
  "/contribution": "Contribution Details | ReConnect-21",
  "/contact": "Contact & FAQs | ReConnect-21",
  "/pass": "Digital Reunion Pass | ReConnect-21",
  "/admin": "Organizer Admin | ReConnect-21"
};

const PAGE_DESCRIPTIONS: Record<string, string> = {
  "/": "ReConnect-21 brings the Class of 2021 together for a reunion at Rock View Farm House on 17 January 2027.",
  "/event": "See the ReConnect-21 reunion countdown, confirmed event details, and organizer-managed schedule.",
  "/friends": "Find classmates who have registered for ReConnect-21. Private contact details are never shown.",
  "/attendees": "Find classmates who have registered for ReConnect-21. Private contact details are never shown.",
  "/memories": "Share and revisit Class of 2021 memories, friendship posts, and reunion polls.",
  "/gallery": "Browse approved ReConnect-21 photos and videos or submit memories for organizer review.",
  "/venue": "Explore Rock View Farm House in Manoharabad, Telangana, and get directions to the reunion venue.",
  "/rsvp": "Register your attendance for the ReConnect-21 Class of 2021 reunion.",
  "/contribution": "Review contribution information for the ReConnect-21 reunion.",
  "/contact": "Contact the ReConnect-21 organizer and find answers to common reunion questions.",
  "/pass": "Check your ReConnect-21 reunion pass status.",
  "/admin": "Organizer tools for managing ReConnect-21."
};

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center pt-28">
      <div
        className="h-10 w-10 rounded-full border-4 border-t-transparent animate-spin"
        style={{ borderColor: "var(--primary-soft)", borderTopColor: "var(--primary)" }}
        aria-label="Loading page"
      />
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const { toast } = useReunion();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    document.title = PAGE_TITLES[location.pathname] || PAGE_TITLES["/"];
    const description = PAGE_DESCRIPTIONS[location.pathname] || PAGE_DESCRIPTIONS["/"];
    let metaDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      document.head.appendChild(metaDescription);
    }
    metaDescription.content = description;
    if (!location.hash) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
            <Route path="/event" element={<PageTransition><EventPage /></PageTransition>} />
            <Route path="/friends" element={<PageTransition><AttendeesPage /></PageTransition>} />
            <Route path="/attendees" element={<PageTransition><AttendeesPage /></PageTransition>} />
            <Route path="/memories" element={<PageTransition><MemoriesPage /></PageTransition>} />
            <Route path="/gallery" element={<PageTransition><GalleryPage /></PageTransition>} />
            <Route path="/venue" element={<PageTransition><VenuePage /></PageTransition>} />
            <Route path="/rsvp" element={<PageTransition><RsvpPage /></PageTransition>} />
            <Route path="/contribution" element={<PageTransition><ContributionPage /></PageTransition>} />
            <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
            <Route path="/pass" element={<PageTransition><PassPage /></PageTransition>} />
            <Route path="/admin" element={<PageTransition><AdminPage /></PageTransition>} />
            <Route path="*" element={<PageTransition><HomePage /></PageTransition>} />
          </Routes>
        </Suspense>
      </main>

      <Footer />

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            aria-label="Scroll to top"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-6 right-5 z-40 h-11 w-11 rounded-full flex items-center justify-center btn-primary-theme shadow-xl cursor-pointer"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full px-5 py-3 text-xs sm:text-sm font-semibold shadow-xl border"
            style={{
              background: "var(--surface-elevated)",
              borderColor: "var(--primary)",
              color: "var(--text)",
              backdropFilter: "blur(14px)"
            }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
