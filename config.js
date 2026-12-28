/**
 * ============================================================
 *  ReConnect 2021 — Easy Site Configuration
 *  Edit values below to customize your reunion website anytime.
 *  No coding needed — just replace text inside the quotes!
 * ============================================================
 */
window.RECONNECT_CONFIG = {
  communityName: "ReConnect 2021",
  tagline: "Once Classmates, Forever Connected.",
  subtitle: "Farmhouse Reunion • Music • Memories • Endless Laughter",
  developerName: "Srinath",

  // Event setup (matches ReConnect_2021.xlsx -> Event Details)
  eventDateISO: "2027-02-14T10:00:00+05:30", // Countdown target date (edit anytime)
  eventDateDisplay: "To be confirmed (Edit in config.js)",
  eventTimeDisplay: "10:00 AM — 10:00 PM",
  farmhouseName: "Your Farmhouse Venue Name",
  farmhouseAddress: "Paste exact farmhouse address here, City",
  googleMapsUrl: "https://maps.google.com",
  rsvpDeadline: "Before Event Week",

  // Finance & Payment
  contributionPerPerson: 1500,
  expectedAttendees: 20,
  currencySymbol: "₹",
  upiId: "yourname@upi",
  upiNote: "Pay ₹1,500 and include your name in the payment note. Organizer will verify credit manually.",
  upiQrImage: "media/upi-qr.png", // Drop your QR image at web/media/upi-qr.png
  organizerEmail: "reconnect2021@gmail.com",
  organizerPhone: "+91 98765 43210",
  driveLink: "https://drive.google.com",

  // Hero background video (optional): drop hero.mp4 in web/media/videos/hero.mp4
  heroVideoUrl: "media/videos/hero.mp4",

  // Photo & Video Gallery items.
  // Replace `src` with your real files inside media/photos/ or media/videos/
  // Example: { type: "video", src: "media/videos/trip.mp4", poster: "media/photos/cover.jpg", ... }
  initialMedia: [
    {
      id: "m1",
      type: "photo",
      category: "farmhouse",
      title: "Golden Hour Lawn",
      subtitle: "Add farmhouse lawn photo here",
      date: "Venue Preview",
      src: "",
      gradient: "linear-gradient(135deg, #f59e0b, #ec4899, #6366f1)",
      badge: "Farmhouse"
    },
    {
      id: "m2",
      type: "video",
      category: "videos",
      title: "ReConnect 2021 Official Teaser",
      subtitle: "Drop media/videos/teaser.mp4",
      date: "Reunion Reel",
      src: "",
      duration: "01:24",
      gradient: "linear-gradient(135deg, #06b6d4, #3b82f6, #8b5cf6)",
      badge: "4K Reel"
    },
    {
      id: "m3",
      type: "photo",
      category: "throwbacks",
      title: "Last Day Classroom Selfie",
      subtitle: "Batch of 2021 memories",
      date: "2021",
      src: "",
      gradient: "linear-gradient(135deg, #10b981, #06b6d4, #3b82f6)",
      badge: "Throwback"
    },
    {
      id: "m4",
      type: "video",
      category: "videos",
      title: "Bonfire & Acoustic Night",
      subtitle: "Drop media/videos/bonfire.mp4",
      date: "Evening Vibe",
      src: "",
      duration: "02:08",
      gradient: "linear-gradient(135deg, #f97316, #ef4444, #9333ea)",
      badge: "Highlight"
    },
    {
      id: "m5",
      type: "photo",
      category: "farmhouse",
      title: "Poolside Sunset Deck",
      subtitle: "Add pool or patio photo",
      date: "Venue Preview",
      src: "",
      gradient: "linear-gradient(135deg, #38bdf8, #818cf8, #c084fc)",
      badge: "Farmhouse"
    },
    {
      id: "m6",
      type: "photo",
      category: "throwbacks",
      title: "Farewell Group Frame",
      subtitle: "All 20 legends together",
      date: "2021",
      src: "",
      gradient: "linear-gradient(135deg, #fb7185, #f43f5e, #fb923c)",
      badge: "Throwback"
    },
    {
      id: "m7",
      type: "video",
      category: "videos",
      title: "Squad Dance Aftermovie",
      subtitle: "Drop media/videos/aftermovie.mp4",
      date: "Main Event",
      src: "",
      duration: "03:15",
      gradient: "linear-gradient(135deg, #a855f7, #ec4899, #f59e0b)",
      badge: "Aftermovie"
    },
    {
      id: "m8",
      type: "photo",
      category: "photos",
      title: "Midnight Chai & Stories",
      subtitle: "Unfiltered laughs all night",
      date: "Moments",
      src: "",
      gradient: "linear-gradient(135deg, #14b8a6, #22c55e, #eab308)",
      badge: "Candid"
    }
  ],

  // 20 pre-created slots matching ReConnect_2021.xlsx -> Attendee Tracker
  initialAttendees: Array.from({ length: 20 }, (_, i) => ({
    serial: i + 1,
    name: "",
    email: "",
    phone: "",
    contribution: 1500,
    status: "Pending",
    dateReceived: "",
    notes: ""
  })),

  // Initial guestbook notes
  initialMemories: [
    {
      id: "mem-1",
      author: "Srinath",
      tag: "Organizer",
      message: "Cannot wait to see the entire 2021 squad back under one roof! Drop your favorite photos & videos right into the gallery.",
      time: "Pinned",
      likes: 12
    },
    {
      id: "mem-2",
      author: "Class of 2021",
      tag: "Nostalgia",
      message: "From last-bench jokes to farmhouse bonfire nights — once classmates, forever connected.",
      time: "Reunion Note",
      likes: 9
    }
  ],

  // Event schedule timeline
  timeline: [
    { time: "10:00 AM", title: "Arrival & Welcome Drinks", desc: "Check-in at the farmhouse, hugs, group polaroids, and refreshing mocktails." },
    { time: "12:00 PM", title: "Throwback Screening & Quiz", desc: "2021 classroom videos, funniest memories, and rapid-fire classmate trivia." },
    { time: "01:30 PM", title: "Grand Reunion Feast", desc: "Buffet lunch, lawn lounge, and catching up with everyone." },
    { time: "04:00 PM", title: "Pool, Lawn Games & Reels", desc: "Tug-of-war, cricket, poolside chill, and shooting the official 4K aftermovie." },
    { time: "07:00 PM", title: "Bonfire, Music & DJ Night", desc: "Acoustic sing-along, open mic stories, dance floor, and cake cutting." },
    { time: "09:30 PM", title: "Group Frame & Send-off", desc: "Final group photo, memories drive upload, and promises for the next meet." }
  ]
};
