export const brand = {
  name: "RIVV",
  promise: "Meet live. Compete live. Move fast.",
  voice: "Loud, playful, sharp, and social.",
  colors: {
    volt: "#D9FF3F",
    coral: "#FF5A4F",
    blue: "#1967FF",
    ink: "#081122",
    cloud: "#F6F8FC",
  },
  sponsorRule:
    "Only one sponsor-backed prize tournament can run each day, and only when a sponsor funds it.",
};

export const channels = [
  {
    slug: "interests",
    name: "Interests",
    tagline: "Jump into fast 1:1 video around one obsession at a time.",
    topics: ["Music", "Fitness", "Fashion", "Gaming", "Books", "Cars", "Anime"],
    accent: "#D9FF3F",
  },
  {
    slug: "nearby",
    name: "Nearby",
    tagline: "See who is active near you, then drop into a live conversation.",
    topics: ["Campus life", "Friday plans", "City events", "Coffee runs", "Study breaks"],
    accent: "#1967FF",
  },
  {
    slug: "language",
    name: "Language",
    tagline: "Match learners with native and fluent speakers in real time.",
    topics: ["Spanish", "French", "Japanese", "Arabic", "Portuguese"],
    accent: "#FF5A4F",
  },
  {
    slug: "creator",
    name: "Creator",
    tagline: "Find your next editor, founder, artist, or stream collab live.",
    topics: ["Music producers", "Photographers", "Editors", "Founders", "Streamers"],
    accent: "#D9FF3F",
  },
  {
    slug: "advice",
    name: "Advice",
    tagline: "Talk to someone with lived experience before you make the next move.",
    topics: ["Career", "Style", "College", "Relationships", "Fitness"],
    accent: "#FF5A4F",
  },
  {
    slug: "hot-takes",
    name: "Hot Takes",
    tagline: "Enter a live prompt, choose your side, and keep the pace high.",
    topics: [
      "Pop culture",
      "Sports takes",
      "Internet trends",
      "Campus drama",
      "Creator economy",
    ],
    accent: "#1967FF",
  },
];

export const quickMatchSamples = [
  {
    name: "Maya",
    ageBand: "22",
    city: "Austin",
    channel: "Music",
    tags: ["DJ sets", "Hyperpop", "Night drives"],
    opener: "Trade one perfect late-night album and one terrible one.",
  },
  {
    name: "Leo",
    ageBand: "24",
    city: "Chicago",
    channel: "Language",
    tags: ["Spanish native", "Travel", "Street photography"],
    opener: "Teach one phrase you would never get from a textbook.",
  },
  {
    name: "Nia",
    ageBand: "21",
    city: "Atlanta",
    channel: "Creator",
    tags: ["Short-form edits", "Fashion shoots", "Brand reels"],
    opener: "Pitch your best collab idea in the next 20 seconds.",
  },
  {
    name: "Jules",
    ageBand: "23",
    city: "Seattle",
    channel: "Hot Takes",
    tags: ["Film Twitter", "Basketball", "Memes"],
    opener: "Hot take: movie theaters should ban phones with lockers.",
  },
];

export const dailyDrops = [
  { time: "12:00 PM CT", label: "Language Lunch Rush", detail: "Spanish, French, and Japanese queues" },
  { time: "4:00 PM CT", label: "Campus Nearby Drop", detail: "Local discovery opens in dense regions" },
  { time: "8:00 PM CT", label: "Trivia Rush", detail: "Pop culture, sports, and music brackets" },
  { time: "9:30 PM CT", label: "Debate Finals", detail: "Prompt-based elimination rounds" },
];

export const tournaments = [
  {
    id: "trivia-pop-8",
    name: "Pop Culture Sprint",
    type: "Trivia",
    time: "8:00 PM CT",
    bracketSize: 8,
    topic: "Pop culture",
    status: "Live tonight",
    prizeMode: "none",
  },
  {
    id: "trivia-sports-16",
    name: "Sports Ladder",
    type: "Trivia",
    time: "8:30 PM CT",
    bracketSize: 16,
    topic: "Sports",
    status: "Open for signups",
    prizeMode: "none",
  },
  {
    id: "debate-culture-8",
    name: "Culture Court",
    type: "Debate",
    time: "9:30 PM CT",
    bracketSize: 8,
    topic: "Hot takes",
    status: "Spectate and vote",
    prizeMode: "none",
  },
];

export const featuredPrizeEvent = {
  date: "Tonight",
  title: "Featured Prize Arena",
  sponsor: "Signal Soda",
  prize: "One custom creator kit + VIP finals badge",
  rules: [
    "Only one sponsor-backed prize event can run per day.",
    "If a sponsor does not fund the day, no prize event appears.",
    "Regular tournaments still run on schedule without prizes.",
  ],
  topic: "Music + creator remix battle trivia",
};

export const leaderboard = [
  { rank: 1, handle: "@mayaonmix", wins: 28, streak: 9, title: "Night Shift Champ" },
  { rank: 2, handle: "@leo.translate", wins: 24, streak: 6, title: "Fluent Finisher" },
  { rank: 3, handle: "@niaframes", wins: 21, streak: 5, title: "Edit Bracket Closer" },
  { rank: 4, handle: "@juleshot", wins: 20, streak: 4, title: "Debate Pressure Cooker" },
  { rank: 5, handle: "@ari.runclub", wins: 18, streak: 3, title: "Nearby MVP" },
];

export const watchHighlights = [
  { title: "Trivia final timer", detail: "See answers lock in, bracket lines animate, and the winner auto-advance." },
  { title: "Debate audience vote", detail: "Eliminated players and spectators vote with a visible close countdown." },
  { title: "Prize-event spotlight", detail: "The daily sponsor-backed event gets its own banner, countdown, and trophy treatment." },
];

export const inboxThreads = [
  { handle: "@mayaonmix", context: "Music QuickMatch", lastMessage: "Send me your final playlist cut.", unread: 2 },
  { handle: "@leo.translate", context: "Language exchange", lastMessage: "Tomorrow 7 PM for another round?", unread: 0 },
  { handle: "@teamculturecourt", context: "Debate invite", lastMessage: "You are seeded for tonight's finals watch room.", unread: 1 },
];

export const faq = [
  {
    question: "Can I browse before I verify?",
    answer: "Yes. You can browse channels, schedules, leaderboards, and watch pages. Verification is required before live participation.",
  },
  {
    question: "How often do prize tournaments happen?",
    answer: "At most once per day, and only when a sponsor has committed the prize for that day.",
  },
  {
    question: "Is this a dating app?",
    answer: "No. RIVV is positioned as live social discovery and competition.",
  },
];

export const supportLanes = [
  { title: "Verification help", detail: "Retry ID checks, selfie mismatch, and appeal flow." },
  { title: "Safety reports", detail: "Block, report, and strike-status follow-up." },
  { title: "Prize claims", detail: "Sponsor-backed reward fulfillment and eligibility questions." },
];

export const profileSnapshot = {
  displayName: "Maya Rivers",
  handle: "@mayaonmix",
  city: "Austin, TX",
  verification: "Age and ID verified",
  interests: ["Music", "Creator", "Hot Takes"],
  languages: ["English", "Spanish learner"],
  creatorRoles: ["DJ", "Editor"],
  achievements: ["Night Shift Champ", "Verified Creator", "9-match streak"],
};

export const launchMetrics = [
  { label: "Default wait target", value: "< 25s" },
  { label: "Connect success goal", value: "97%+" },
  { label: "7-day retention", value: "28%+" },
  { label: "Verification to live", value: "55%+" },
];
