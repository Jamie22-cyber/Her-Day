// =====================================================================
// HER DAY INITIATIVE — SITE CONTENT
// Edit this file to change text, photos, video and contacts.
// Photos live in /public/images. Replace a file with your real photo
// using the SAME file name and it updates everywhere automatically.
// =====================================================================

export const siteConfig = {
  brand: {
    name: "Her Day Initiative",
    tagline: "Every girl deserves her day — with dignity.",
    subhero:
      "We provide menstrual hygiene support and education so no girl misses school because of her period.",
  },

  images: {
    hero: "/images/hero.jpg", // wide outreach photo (landscape)
    about: "/images/about.jpg", // portrait-style outreach photo
  },

  impactStats: [
    { label: "Girls Reached", value: 100, suffix: "+" },
    { label: "School Outreach", value: 1, suffix: "" },
    { label: "Where We Started", value: "Kaduna", isText: true },
  ],

  featuredOutreach: {
    title: "Her Day Outreach at Bestway Schools",
    date: "December 5, 2025",
    location: "Kaduna State, Nigeria",
    reached: "Over 100 girls",
    summary:
      "On December 5, 2025, our team visited Bestway Schools in Kaduna and reached over 100 girls with sanitary pads, menstrual cycle calendars, an open health talk and refreshments.",
    activities: [
      {
        title: "Sanitary Pad Distribution",
        description: "Every girl present received free sanitary pads for safe, hygienic period care.",
      },
      {
        title: "Menstrual Cycle Calendars",
        description: "We handed out menstrual cycle calendars and showed the girls how to calculate and track their periods.",
      },
      {
        title: "Menstrual Health Talk",
        description: "An open, shame-free talk on body changes, hygiene and the myths around periods.",
      },
      {
        title: "Refreshments",
        description: "We shared refreshments with the girls to make the day warm and welcoming.",
      },
    ],
    // Paste a YouTube embed link here, e.g. "https://www.youtube-nocookie.com/embed/VIDEO_ID"
    // Leave empty ("") and the video section stays hidden.
    videoSlot: {
      embedUrl: "",
      caption: "Highlights from our outreach at Bestway Schools, Kaduna",
    },
    // Replace each file in /public/images with a real outreach photo (same name),
    // then update the caption to describe that photo.
    gallery: [
      { id: 1, url: "/images/outreach-1.jpg", caption: "Her Day outreach at Bestway Schools, Kaduna" },
      { id: 2, url: "/images/outreach-2.jpg", caption: "Sanitary pad distribution" },
      { id: 3, url: "/images/outreach-3.jpg", caption: "Menstrual cycle calendars handed out to the girls" },
      { id: 4, url: "/images/outreach-4.jpg", caption: "Menstrual health talk" },
      { id: 5, url: "/images/outreach-5.jpg", caption: "Questions and answers with the girls" },
      { id: 6, url: "/images/outreach-6.jpg", caption: "Learning to track the cycle" },
      { id: 7, url: "/images/outreach-7.jpg", caption: "Refreshments after the session" },
      { id: 8, url: "/images/outreach-8.jpg", caption: "Group photo at Bestway Schools" },
    ],
  },

  focusAreas: [
    {
      title: "Menstrual Health & Hygiene",
      description: "Giving girls sanitary pads and practical guidance on period hygiene so they stay healthy and confident.",
      tag: "Dignity & Health",
    },
    {
      title: "Girl-Child Education",
      description: "Helping girls stay in class every day of the month, with the supplies and confidence they need.",
      tag: "School Attendance",
    },
    {
      title: "Period Tracking Awareness",
      description: "Teaching girls to calculate and track their cycle with simple calendars, so their period never catches them off guard.",
      tag: "Cycle Literacy",
    },
  ],

  // Add real quotes here once you collect them. While this list is empty,
  // the testimonials section stays hidden.
  // Example: { quote: "...", author: "Name", role: "Teacher, Bestway Schools" }
  testimonials: [],

  // Fill these in with Her Day's real contacts. Empty ones are hidden.
  contact: {
    email: "", // e.g. "herdayinitiative@gmail.com"
    phone: "", // e.g. "+234 901 234 5678"
    whatsapp: "", // e.g. "https://wa.me/2349012345678"
    instagram: "", // e.g. "https://instagram.com/herdayinitiative"
    location: "Kaduna State, Nigeria",
  },

  credit: {
    name: "Osrium Technologies",
    url: "https://osriumtechnologies.com",
  },
};
