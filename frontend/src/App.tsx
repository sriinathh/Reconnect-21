import React, { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import EventPage from "./pages/EventPage";
import AttendeesPage from "./pages/AttendeesPage";
import ContributionPage from "./pages/ContributionPage";
import GalleryPage from "./pages/GalleryPage";
import MemoriesPage from "./pages/MemoriesPage";
import VenuePage from "./pages/VenuePage";
import RsvpPage from "./pages/RsvpPage";
import ContactPage from "./pages/ContactPage";
import PassPage from "./pages/PassPage";
import AdminPage from "./pages/AdminPage";
import { useReunion } from "./contexts/ReunionContext";

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();
  const { toast } = useReunion();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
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
