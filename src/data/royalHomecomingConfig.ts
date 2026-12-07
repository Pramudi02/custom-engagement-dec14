import type { RsvpDelivery, RsvpQuestion } from "./weddingContent";

export interface WeddingEvent {
  title: string;
  time: string;
  location: string;
  icon: string;
}

export interface TimelineStep {
  year?: string;
  title: string;
  desc: string;
}

export interface RoyalHomecomingConfig {
  id: string;
  name: string;
  category: "modern";
  occasion: "wedding" | "engagement";
  desc: string;
  musicUrl: string;
  animationType: "particles";
  coupleNames: [string, string];
  coupleSubtitles?: [string, string];
  weddingDate: string;
  rsvpDeadline?: string;
  rsvpDelivery?: RsvpDelivery;
  rsvpWhatsappNumber?: string;
  timeLabel: string;
  displayDate?: string;
  dressCode?: string;
  venue?: string;
  venueAddress?: string;
  coverTitle?: string;
  coverSubtitle?: string;
  invitationWording?: string;
  countdownTitle?: string;
  storyTitle?: string;
  storyText?: string;
  footerQuote?: string;
  mapUrl?: string;
  heroImage: string;
  storyPhoto1: string;
  introVideoUrl: string;
  introVideoPoster: string;
  galleryImages: string[];
  timeline: TimelineStep[];
  events: WeddingEvent[];
  rsvpQuestions?: RsvpQuestion[];
  contentMode: "catalogue" | "customer";
}

export const ROYAL_HOMECOMING_CONFIG: RoyalHomecomingConfig = {
  id: "velvet-homecoming",
  name: "Royal Homecoming",
  category: "modern",
  occasion: "engagement",
  desc: "Cinematic homecoming reception invitation in deep red, burgundy, ink black and gold. Includes an animated video envelope reveal, luxury venue maps, and couple photography.",
  musicUrl: "/velvet-homecoming/music.mp3",
  animationType: "particles",
  coupleNames: ["Shashi", "Rithu"],
  coupleSubtitles: ["Shashitha", "Nilisha"],
  weddingDate: "2026-12-14T17:34:00",
  rsvpDeadline: "",
  rsvpDelivery: "local",
  rsvpWhatsappNumber: "",
  timeLabel: "Monday - 14 Dec 2026 at 5:34 PM",
  displayDate: "Monday - 14 Dec 2026",
  dressCode: "",
  venue: "Heritance Kandalama",
  venueAddress: "Heritance Kandalama",
  coverTitle: "The Engagement Ceremony of",
  countdownTitle: "Counting Down",
  mapUrl: "https://maps.app.goo.gl/Pp1RrmWrFDvX5jSE7?g_st=iw",
  heroImage: "/velvet-homecoming/hero.webp",
  storyPhoto1: "/velvet-homecoming/story.webp",
  introVideoUrl: "/velvet-homecoming/envelope-open.mp4",
  introVideoPoster: "/velvet-homecoming/envelope-closed.webp",
  galleryImages: [
    "/royal-monarch/beach-1.webp",
    "/royal-monarch/beach-2.webp",
    "/royal-monarch/beach-3.webp",
    "/royal-monarch/beach-4.webp",
    "/royal-monarch/beach-5.webp",
    "/royal-monarch/beach-6.webp",
  ],
  timeline: [
    {
      year: "",
      title: "The Beginning",
      desc: "A chance meeting on an ordinary day turned two strangers into inseparable friends.",
    },
    {
      year: "",
      title: "Falling in Love",
      desc: "Long conversations and shared dreams slowly grew into something far deeper than friendship.",
    },
    {
      year: "",
      title: "The Proposal",
      desc: "Under a sky full of stars, one quiet question changed everything: forever, yes.",
    },
    {
      year: "",
      title: "Building a Life",
      desc: "From a first home to countless little adventures, we built a whole world of our own.",
    },
    {
      year: "",
      title: "Forever Begins",
      desc: "Surrounded by the people we love most, we joyfully begin our happily ever after.",
    },
  ],
  events: [
    {
      title: "Engagement Ceremony",
      time: "5:34 PM onwards",
      location: "Heritance Kandalama",
      icon: "rings",
    },
    {
      title: "Welcome Toast",
      time: "6:30 PM",
      location: "Heritance Kandalama",
      icon: "glass",
    },
    {
      title: "Engagement Lunch",
      time: "7:30 PM",
      location: "Heritance Kandalama",
      icon: "utensils",
    },
    {
      title: "Music & Dancing",
      time: "8:30 PM",
      location: "Heritance Kandalama",
      icon: "music",
    },
  ],
  contentMode: "customer",
};
