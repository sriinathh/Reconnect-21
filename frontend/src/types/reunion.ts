export type ThemeId =
  | "light-nature"
  | "dark-cinematic"
  | "green-nature"
  | "purple-glow"
  | "modern-blue";

export interface ReunionSettings {
  communityName: string;
  eventName?: string;
  tagline: string;
  subtitle: string;
  developerName: string;
  eventDateISO: string;
  eventDateDisplay: string;
  eventDay?: string;
  eventTimeDisplay: string;
  farmhouseName: string;
  farmhouseAddress: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl: string;
  bingMapsUrl?: string;
  venueWebsite?: string;
  rsvpDeadline: string;
  contributionPerPerson: number;
  expectedAttendees?: number;
  currencySymbol: string;
  upiId: string;
  upiNote: string;
  upiQrImage?: string;
  organizerEmail: string;
  organizerPhone: string;
  driveLink: string;
  facilities?: string[];
}

export interface Attendee {
  id: string;
  serial: number;
  name: string;
  email: string;
  phone: string;
  contribution: number;
  status: "Paid" | "Pending";
  invited?: boolean;
  dateReceived: string;
  utr?: string;
  notes?: string;
}

export interface MediaItem {
  id: string;
  type: "photo" | "video";
  category: string;
  title: string;
  subtitle: string;
  date: string;
  src: string;
  badge?: string;
  filename?: string;
  folder?: string;
  size?: number;
  likes?: number;
}

export interface MemoryPost {
  id: string;
  author: string;
  tag: string;
  message: string;
  time: string;
  likes: number;
  approved?: boolean;
  pendingApproval?: boolean;
}

export interface EmailStatus {
  smtpConfigured: boolean;
  host?: string | null;
  from?: string | null;
}

export interface EmailLog {
  id: string;
  target: string;
  subject: string;
  message: string;
  mode: string;
  total: number;
  sentCount: number;
  failedCount: number;
  createdAt: string;
}

export interface TimelineItem {
  id: string;
  title: string;
  timeLabel: string;
  description: string;
  icon: "arrival" | "breakfast" | "intro" | "games" | "lunch" | "music" | "photos" | "snacks" | "bonfire";
  accent: string;
}
