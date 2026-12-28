import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
import type {
  Attendee,
  EmailLog,
  EmailStatus,
  MediaItem,
  MemoryPost,
  ReunionSettings,
  TimelineItem
} from "../types/reunion";

function getReactionToken() {
  const key = "rc21_reaction_token";
  let token = localStorage.getItem(key);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(key, token);
  }
  return token;
}

export const DEFAULT_EXPECTED_FRIENDS = 28;
export const DEFAULT_CONTRIBUTION = 1500;

export const DEFAULT_SETTINGS: ReunionSettings = {
  communityName: "ReConnect-21",
  eventName: "ReConnect-21 Friends Meetup",
  tagline: "Once Classmates, Forever Connected.",
  subtitle:
    "A get-together to relive old memories, catch up on new journeys, and strengthen the bond that started back in 2021.",
  developerName: "Srinath",
  eventDateISO: "2027-01-17T00:00:00+05:30",
  eventDateDisplay: "Sunday, 17 January 2027",
  eventDay: "Sunday",
  eventTimeDisplay: "To Be Finalized",
  farmhouseName: "Rock View Farm House",
  farmhouseAddress: "Manoharabad, Telangana, India",
  latitude: 17.732042,
  longitude: 78.445503,
  googleMapsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.732042%2C78.445503",
  bingMapsUrl: "https://www.bing.com/maps?cp=17.732042~78.445503&lvl=15",
  venueWebsite: "http://www.rockviewfarm.in",
  rsvpDeadline: "Before Event Week",
  contributionPerPerson: DEFAULT_CONTRIBUTION,
  expectedAttendees: DEFAULT_EXPECTED_FRIENDS,
  currencySymbol: "₹",
  upiId: "",
  upiNote:
    "After completing your payment, please share your payment reference with the organizer. Your payment will be manually verified.",
  upiQrImage: "",
  organizerEmail: "reconnect2021@gmail.com",
  organizerPhone: "",
  driveLink: "",
  facilities: ["Spacious Lawn", "Food & Dining", "Parking Available", "Outdoor Seating", "Entertainment Space"]
};

export const CONFIGURABLE_TIMELINE: TimelineItem[] = [
  { id: "t1", title: "Friends Arrival", timeLabel: "TBD", description: "Check-in, warm welcomes & group polaroids.", icon: "arrival", accent: "#087a45" },
  { id: "t2", title: "Welcome & Breakfast", timeLabel: "TBD", description: "Tea, coffee & light morning bites.", icon: "breakfast", accent: "#d97706" },
  { id: "t3", title: "Icebreakers", timeLabel: "TBD", description: "Introductions & throwback stories.", icon: "intro", accent: "#0ea5e9" },
  { id: "t4", title: "Games & Activities", timeLabel: "TBD", description: "Friendly competitions & team fun.", icon: "games", accent: "#16a34a" },
  { id: "t5", title: "Lunch Together", timeLabel: "TBD", description: "Grand farmhouse reunion feast.", icon: "lunch", accent: "#ea580c" },
  { id: "t6", title: "Music & Fun", timeLabel: "TBD", description: "Playlist, dance & open mic.", icon: "music", accent: "#7c3aed" },
  { id: "t7", title: "Group Photos", timeLabel: "TBD", description: "Capture the Class of 2021 frame.", icon: "photos", accent: "#2563eb" },
  { id: "t8", title: "Evening Snacks", timeLabel: "TBD", description: "Chai & snacks at golden hour.", icon: "snacks", accent: "#d9b65d" },
  { id: "t9", title: "Bonfire & Hangout", timeLabel: "TBD", description: "Relax, talk & enjoy the night.", icon: "bonfire", accent: "#dc2626" }
];

interface ReunionContextValue {
  backendOnline: boolean;
  loading: boolean;
  settings: ReunionSettings;
  attendees: Attendee[];
  namedAttendees: Attendee[];
  paidAttendees: Attendee[];
  expectedCount: number;
  expectedCollection: number;
  verifiedCollected: number;
  pendingAmount: number;
  media: MediaItem[];
  memories: MemoryPost[];
  schedule: TimelineItem[];
  emailStatus: EmailStatus;
  emailLogs: EmailLog[];
  toast: string;
  showToast: (msg: string) => void;
  refreshAll: () => Promise<void>;
  submitRsvp: (payload: { name: string; email: string; phone?: string; notes?: string }) => Promise<Attendee>;
  uploadMedia: (formData: FormData) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  likeMedia: (id: string) => Promise<MediaItem>;
  addMemory: (payload: { author: string; tag: string; message: string }) => Promise<void>;
  likeMemory: (id: string) => Promise<void>;
  sendBulkEmails: (payload: {
    target: string;
    subject: string;
    message: string;
    includeReceipt?: boolean;
    customEmails?: string[];
  }) => Promise<EmailLog>;
}

const ReunionContext = createContext<ReunionContextValue | null>(null);

export function ReunionProvider({ children }: { children: React.ReactNode }) {
  const [backendOnline, setBackendOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<ReunionSettings>(DEFAULT_SETTINGS);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [memories, setMemories] = useState<MemoryPost[]>([]);
  const [schedule, setSchedule] = useState<TimelineItem[]>(CONFIGURABLE_TIMELINE);
  const [emailStatus, setEmailStatus] = useState<EmailStatus>({ smtpConfigured: false });
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [toast, setToast] = useState("");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      await api.health();
      setBackendOnline(true);
      const [st, at, md, mm, sch] = await Promise.all([
        api.getSettings(),
        api.getAttendees(),
        api.getMedia(),
        api.getMemories(),
        api.getSchedule()
      ]);

      // Load real confirmed event settings from backend (protecting against legacy placeholders)
      setSettings({
        ...DEFAULT_SETTINGS,
        ...st,
        communityName: "ReConnect-21",
        eventName: "ReConnect-21 Friends Meetup",
        expectedAttendees: Math.max(Number(st.expectedAttendees || DEFAULT_EXPECTED_FRIENDS), 28),
        contributionPerPerson: st.contributionPerPerson || DEFAULT_CONTRIBUTION,
        eventDateISO: "2027-01-17T00:00:00+05:30",
        eventDateDisplay: "Sunday, 17 January 2027",
        farmhouseName: "Rock View Farm House",
        farmhouseAddress: "Manoharabad, Telangana, India",
        latitude: 17.732042,
        longitude: 78.445503,
        googleMapsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.732042%2C78.445503",
        bingMapsUrl: "https://www.bing.com/maps?cp=17.732042~78.445503&lvl=15",
        venueWebsite: "http://www.rockviewfarm.in",
        organizerEmail:
          st.organizerEmail && st.organizerEmail !== "organizer@example.com"
            ? st.organizerEmail
            : "reconnect2021@gmail.com"
      });
      setAttendees(Array.isArray(at) ? at : []);
      setMedia(Array.isArray(md) ? md : []);
      setMemories(Array.isArray(mm) ? mm : []);
      setSchedule(Array.isArray(sch) ? sch : CONFIGURABLE_TIMELINE);
    } catch {
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Derived strictly from real database records (never invent fake friends!)
  const safeAttendees = Array.isArray(attendees) ? attendees : [];
  const namedAttendees = safeAttendees.filter((a) => a && a.name && a.name.trim().length > 0);
  const paidAttendees = namedAttendees.filter((a) => a.status === "Paid");
  const expectedCount = Math.max(settings.expectedAttendees || DEFAULT_EXPECTED_FRIENDS, namedAttendees.length);
  const perPerson = settings.contributionPerPerson || DEFAULT_CONTRIBUTION;
  const expectedCollection = expectedCount * perPerson;
  const verifiedCollected = paidAttendees.reduce((sum, a) => sum + Number(a.contribution || perPerson), 0);
  const pendingAmount = Math.max(0, expectedCollection - verifiedCollected);

  const submitRsvp = async (payload: { name: string; email: string; phone?: string; notes?: string }) => {
    const emptySlot = attendees.find((a) => !a.name || !a.name.trim());
    let saved: Attendee;
    if (emptySlot) {
      saved = await api.updateAttendee(emptySlot.id, {
        ...emptySlot,
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone?.trim() || "",
        notes: payload.notes?.trim() || ""
      });
      setAttendees((prev) => prev.map((a) => (a.id === saved.id ? saved : a)));
    } else {
      saved = await api.addAttendee({
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone?.trim() || "",
        notes: payload.notes?.trim() || "",
        contribution: perPerson,
        status: "Pending"
      });
      setAttendees((prev) => [...prev, saved]);
    }
    showToast(`Welcome ${saved.name}! Your RSVP is recorded (Pending organizer verification).`);
    return saved;
  };

  const uploadMedia = async (formData: FormData) => {
    const res = await api.uploadMedia(formData);
    setMedia((prev) => [...res.added, ...prev]);
    showToast(`Uploaded ${res.added.length} item(s) to the gallery!`);
  };

  const deleteMedia = async (id: string) => {
    await api.deleteMedia(id);
    setMedia((prev) => prev.filter((m) => m.id !== id));
    showToast("Media item removed.");
  };

  const likeMedia = async (id: string) => {
    const updated = await api.likeMedia(id, getReactionToken());
    setMedia((prev) => prev.map((item) => item.id === id ? updated : item));
    return updated;
  };

  const addMemory = async (payload: { author: string; tag: string; message: string }) => {
    await api.addMemory(payload);
    showToast("Memory submitted for organizer approval.");
  };

  const likeMemory = async (id: string) => {
    const updated = await api.likeMemory(id, getReactionToken());
    setMemories((prev) => prev.map((m) => (m.id === id ? updated : m)));
  };

  const sendBulkEmails = async (payload: {
    target: string;
    subject: string;
    message: string;
    includeReceipt?: boolean;
    customEmails?: string[];
  }) => {
    const res = await api.sendEmails(payload);
    setEmailLogs((prev) => [res.log, ...prev]);
    showToast(
      res.mode === "smtp"
        ? `Sent ${res.log.sentCount}/${res.log.total} emails via SMTP!`
        : `Preview logged ${res.log.total} email(s). Configure SMTP in backend/.env for live delivery.`
    );
    return res.log;
  };

  return (
    <ReunionContext.Provider
      value={{
        backendOnline,
        loading,
        settings,
        attendees,
        namedAttendees,
        paidAttendees,
        expectedCount,
        expectedCollection,
        verifiedCollected,
        pendingAmount,
        media,
        memories,
        schedule,
        emailStatus,
        emailLogs,
        toast,
        showToast,
        refreshAll,
        submitRsvp,
        uploadMedia,
        deleteMedia,
        likeMedia,
        addMemory,
        likeMemory,
        sendBulkEmails
      }}
    >
      {children}
    </ReunionContext.Provider>
  );
}

export function useReunion() {
  const ctx = useContext(ReunionContext);
  if (!ctx) throw new Error("useReunion must be used inside ReunionProvider");
  return ctx;
}
