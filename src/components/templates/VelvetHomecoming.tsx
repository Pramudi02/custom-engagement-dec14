"use client";
import { formatRsvpDeadline } from "@/lib/rsvpDeadlineMessage";
import { ExtraRsvpFields } from "./ExtraRsvpFields";

import React, { useState, useEffect } from "react";
import { Clock, Calendar, Heart, Send, Mail, Volume2, VolumeX, X, Navigation } from "lucide-react";
import GuestPersonalization, { type PersonalizedGuestProps } from "./GuestPersonalization";
import LuxuryVenueMap from "./LuxuryVenueMap";
import FeaturedWeddingSchedule from "./FeaturedWeddingSchedule";

interface WeddingEvent {
  title: string;
  time: string;
  location: string;
  icon: string;
}

interface TimelineStep {
  year?: string;
  title: string;
  desc: string;
}

interface GuestWish {
  id: number;
  name: string;
  message: string;
  date: string;
}

interface VelvetHomecomingProps extends PersonalizedGuestProps {
  config: {
    id: string;
    dressCode?: string;
    rsvpDeadline?: string;
    contentMode?: "catalogue" | "customer";
    venue?: string;
    venueAddress?: string;
    coupleNames: [string, string];
    rsvpQuestions?: import("@/data/weddingContent").RsvpQuestion[];
    coupleSubtitles?: [string, string];
    weddingDate: string;
    timeLabel: string;
    displayDate?: string;
    events: WeddingEvent[];
    timeline: TimelineStep[];
    galleryImages: string[];
    heroImage?: string;
    storyPhoto1?: string;
    coverTitle?: string;
    coverSubtitle?: string;
    invitationWording?: string;
    countdownTitle?: string;
    storyTitle?: string;
    storyText?: string;
    footerQuote?: string;
    mapUrl?: string;
  };
  timeLeft: { days: number; hours: number; minutes: number; seconds: number };
  wishes: GuestWish[];
  rsvpStatus: "accept" | "decline" | null;
  setRsvpStatus: (status: "accept" | "decline" | null) => void;
  guestCount: number;
  setGuestCount: (count: number) => void;
  submitted: boolean;
  handleRsvpSubmit: (event: React.FormEvent) => void;
  wishName: string;
  setWishName: (name: string) => void;
  wishMessage: string;
  setWishMessage: (message: string) => void;
  handleWishSubmit: (event: React.FormEvent) => void;
  wishSent: boolean;
  musicPlaying: boolean;
  setMusicPlaying: (playing: boolean) => void;
  isEmbed?: boolean;
  showCouplePhoto?: boolean;
}

const FONT_HEAD = "var(--velvet-font-head, 'Cinzel', 'Playfair Display', Georgia, serif)";
const FONT_SERIF = "var(--velvet-font-serif, 'Cormorant Garamond', Georgia, serif)";
const FONT_SCRIPT = "var(--velvet-font-script, 'Pinyon Script', 'Great Vibes', cursive)";
const FONT_SANS = "var(--velvet-font-sans, 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif)";

const INVITATION_TIME_ZONE = "Asia/Colombo";

function parseInvitationDate(value: string) {
  const trimmedValue = value.trim();
  const normalizedValue = /^\d{4}-\d{2}-\d{2}$/.test(trimmedValue)
    ? `${trimmedValue}T00:00:00+05:30`
    : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(trimmedValue)
      ? `${trimmedValue}+05:30`
      : trimmedValue;
  const date = new Date(normalizedValue);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatInvitationDate(value: string, options: Intl.DateTimeFormatOptions, fallback = "") {
  const date = parseInvitationDate(value);
  return date
    ? new Intl.DateTimeFormat("en-US", { ...options, timeZone: INVITATION_TIME_ZONE }).format(date)
    : fallback;
}

function getOrdinalSuffix(day: number) {
  const remainder = day % 100;
  if (remainder >= 11 && remainder <= 13) return "th";
  if (day % 10 === 1) return "st";
  if (day % 10 === 2) return "nd";
  if (day % 10 === 3) return "rd";
  return "th";
}

const CardFrameCorners = ({ size = 14 }: { size?: number }) => (
  <span aria-hidden="true" className="pointer-events-none">
    <span style={{ position: "absolute", width: `${size}px`, height: `${size}px`, top: "10px", left: "10px", borderTop: "1.5px solid var(--invitation-border, rgba(195, 164, 92, 0.75))", borderLeft: "1.5px solid var(--invitation-border, rgba(195, 164, 92, 0.75))", borderTopLeftRadius: "3px" }} />
    <span style={{ position: "absolute", width: `${size}px`, height: `${size}px`, top: "10px", right: "10px", borderTop: "1.5px solid var(--invitation-border, rgba(195, 164, 92, 0.75))", borderRight: "1.5px solid var(--invitation-border, rgba(195, 164, 92, 0.75))", borderTopRightRadius: "3px" }} />
    <span style={{ position: "absolute", width: `${size}px`, height: `${size}px`, bottom: "10px", left: "10px", borderBottom: "1.5px solid var(--invitation-border, rgba(195, 164, 92, 0.75))", borderLeft: "1.5px solid var(--invitation-border, rgba(195, 164, 92, 0.75))", borderBottomLeftRadius: "3px" }} />
    <span style={{ position: "absolute", width: `${size}px`, height: `${size}px`, bottom: "10px", right: "10px", borderBottom: "1.5px solid var(--invitation-border, rgba(195, 164, 92, 0.75))", borderRight: "1.5px solid var(--invitation-border, rgba(195, 164, 92, 0.75))", borderBottomRightRadius: "3px" }} />
  </span>
);

export default function VelvetHomecoming({
  isEmbed = false,
  config,
  timeLeft,
  wishes,
  rsvpStatus,
  setRsvpStatus,
  guestCount,
  setGuestCount,
  submitted,
  handleRsvpSubmit,
  wishName,
  setWishName,
  wishMessage,
  setWishMessage,
  handleWishSubmit,
  wishSent,
  musicPlaying,
  setMusicPlaying,
  guestName,
  showCouplePhoto,
}: VelvetHomecomingProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const showHeroImage = showCouplePhoto !== undefined ? showCouplePhoto : Boolean(config.heroImage);
  const formattedRsvpDeadline = formatRsvpDeadline(config.rsvpDeadline);

  const primaryEvent = config.events.find((event) => /engagement|homecoming|wedding|reception/i.test(event.title)) || config.events[0];
  const weddingDay = Number(formatInvitationDate(config.weddingDate, { day: "numeric" }));
  const weddingWeekday = formatInvitationDate(config.weddingDate, { weekday: "long" }, config.timeLabel).toUpperCase();
  const weddingDateLabel = weddingDay
    ? `${weddingDay}${getOrdinalSuffix(weddingDay)} ${formatInvitationDate(config.weddingDate, { month: "long" })} ${formatInvitationDate(config.weddingDate, { year: "numeric" })}`
    : config.timeLabel;
  const weddingTime = formatInvitationDate(config.weddingDate, { hour: "numeric", minute: "2-digit", hour12: true }, primaryEvent?.time || "10:00 AM");
  const eventLocation = config.contentMode === "customer"
    ? (config.venueAddress?.trim() || config.venue?.trim() || primaryEvent?.location?.trim() || "")
    : (primaryEvent?.location || "Earl's Regency Hotel, Kandy");

  const parsedWeddingDate = parseInvitationDate(config.weddingDate) || new Date();
  const toCalendarDate = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const calendarStart = toCalendarDate(parsedWeddingDate);
  const calendarEndDate = new Date(parsedWeddingDate);
  calendarEndDate.setHours(calendarEndDate.getHours() + 5);
  const calendarEnd = toCalendarDate(calendarEndDate);
  const calUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${config.coupleNames[0]} & ${config.coupleNames[1]} ${primaryEvent?.title || "Wedding Ceremony"}`)}&dates=${calendarStart}/${calendarEnd}&details=${encodeURIComponent(config.coupleSubtitles?.join(" & ") || "")}&location=${encodeURIComponent(eventLocation)}&ctz=Asia%2FColombo`;
  const [bgImage, setBgImage] = useState("/velvet-homecoming/velvet-web.webp");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setBgImage("/velvet-homecoming/velvet-mobile.webp");
      } else {
        setBgImage("/velvet-homecoming/velvet-web.webp");
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Inject luxury typography & animations (Google Fonts, foil sheen, floating embers)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const styleId = "velvet-foil-style";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800&family=Cinzel+Decorative:wght@400;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Pinyon+Script&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
        :root {
          --velvet-font-head: 'Cinzel', 'Playfair Display', Georgia, serif;
          --velvet-font-display: 'Cinzel Decorative', 'Cinzel', Georgia, serif;
          --velvet-font-serif: 'Cormorant Garamond', Georgia, serif;
          --velvet-font-script: 'Pinyon Script', 'Great Vibes', cursive;
          --velvet-font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
        }
        @keyframes chFoilSheen {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-foil-sheen {
          background-size: 220% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: chFoilSheen 8s ease-in-out infinite;
        }
        @keyframes velvetEmberRise {
          0%   { opacity: 0;    transform: translateY(0)     translateX(0)      rotate(0deg);   }
          8%   { opacity: 0.85; }
          85%  { opacity: 0.6;  }
          100% { opacity: 0;    transform: translateY(-110vh) translateX(var(--dx)) rotate(var(--rot)); }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // Animate floating gold embers
  useEffect(() => {
    if (typeof window === "undefined") return;
    const container = document.getElementById("velvet-embers-container");
    if (!container) return;
    const spans = Array.from(container.querySelectorAll<HTMLElement>("span"));
    const totalDuration = 7000;
    const stagger = totalDuration / spans.length;
    const timers: ReturnType<typeof setTimeout>[] = [];

    spans.forEach((span, i) => {
      const sizes = [8.8, 4.4, 6.6, 11, 6.6, 4.4, 8.8, 6.6, 11, 4.4, 6.6, 8.8];
      const sz = sizes[i] ?? 6.6;
      const dx = (Math.random() - 0.5) * 80;
      const rot = (Math.random() - 0.5) * 360;
      const dur = 5500 + Math.random() * 3000;

      span.style.setProperty("--dx", `${dx}px`);
      span.style.setProperty("--rot", `${rot}deg`);
      span.style.width = `${sz}px`;
      span.style.height = `${sz}px`;
      span.style.opacity = "0";

      const launch = () => {
        span.style.animation = "none";
        span.style.bottom = "0px";
        void span.offsetHeight;
        span.style.animation = `velvetEmberRise ${dur}ms cubic-bezier(0.22,0.61,0.36,1) forwards`;
        const delay = dur + 600 + Math.random() * 2000;
        timers.push(setTimeout(launch, delay));
      };

      timers.push(setTimeout(launch, i * stagger + Math.random() * 400));
    });

    return () => timers.forEach(clearTimeout);
  }, []);

  const renderAnimatedLetters = (text: string, startDelay: number, baseClass: string = "inline-block") => {
    return text.split("").map((char, index) => {
      const delay = startDelay + index * 0.04;
      return (
        <span
          key={index}
          className={baseClass + " transition-all duration-[0.7s] ease-[cubic-bezier(0.16,1,0.3,1)]"}
          style={{
            color: "var(--invitation-text, #380811)",
            opacity: mounted ? 1 : 0.9,
            transform: mounted ? "translateY(0)" : "translateY(10px)",
            filter: mounted ? "none" : "blur(2px)",
            transitionDelay: `${delay}s`,
            whiteSpace: char === " " ? "pre" : "normal"
          }}
        >
          {char}
        </span>
      );
    });
  };

  return (
    <div
      className="relative overflow-hidden overflow-x-hidden w-full min-h-screen text-center pb-28"
      style={{
        backgroundColor: "var(--invitation-background, #FAF4E8)",
        color: "var(--invitation-text, #4A2B24)",
        fontFamily: FONT_SERIF,
        fontSize: "17px",
        lineHeight: "1.7",
      }}
    >
      {/* Background webp textures */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center transition-all duration-300"
        style={{
          backgroundImage: `radial-gradient(75% 64% at 50% 46%, rgba(250, 244, 232, 0.95), rgba(250, 244, 232, 0.65) 44%, rgba(250, 244, 232, 0.2) 66%, transparent 78%), url(${bgImage})`,
        }}
      />

      {/* Foil sheen noise overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%20240%20240'%3E%0A%20%20%20%20%20%20%20%3Cfilter%20id%3D'n'%3E%0A%20%20%20%20%20%20%20%20%20%3CfeTurbulence%20type%3D'fractalNoise'%20baseFrequency%3D'0.92'%20numOctaves%3D'2'%20stitchTiles%3D'stitch'%2F%3E%0A%20%20%20%20%20%20%20%20%20%3CfeColorMatrix%20values%3D'0%200%200%200%200.78%200%200%200%200%200.63%200%200%200%200%200.34%200%200%200%200.55%200'%2F%3E%0A%20%20%20%20%20%20%20%3C%2Ffilter%3E%0A%20%20%20%20%20%20%20%3Crect%20width%3D'100%25'%20height%3D'100%25'%20filter%3D'url(%23n)'%20opacity%3D'0.4'%2F%3E%0A%20%20%20%20%20%3C%2Fsvg%3E")`,
          backgroundSize: "240px 240px",
          mixBlendMode: "multiply",
        }}
      />

      {/* Drifting gold ember particles */}
      <div
        id="velvet-embers-container"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
        style={{ zIndex: 90 }}
      >
        {([
          { left: "6%",  size: 8.8 },
          { left: "14%", size: 4.4 },
          { left: "23%", size: 6.6 },
          { left: "32%", size: 11  },
          { left: "41%", size: 6.6 },
          { left: "50%", size: 4.4 },
          { left: "59%", size: 8.8 },
          { left: "68%", size: 6.6 },
          { left: "77%", size: 11  },
          { left: "86%", size: 4.4 },
          { left: "94%", size: 6.6 },
          { left: "19%", size: 8.8 },
        ] as { left: string; size: number }[]).map((e, i) => (
          <span
            key={i}
            className="absolute"
            style={{
              left: e.left,
              bottom: 0,
              width: `${e.size}px`,
              height: `${e.size}px`,
              borderRadius: "52% 0 52% 52%",
              background: "radial-gradient(circle at 35% 35%, rgba(244,226,217,0.95), rgba(163,21,44,0.4) 65%, rgba(163,21,44,0) 100%)",
              filter: "blur(0.3px)",
              opacity: 0,
            }}
          />
        ))}
      </div>

      {/* Fixed Music Toggle */}
      {!isEmbed && (
        <button
          type="button"
          data-invitation-music
          onClick={() => setMusicPlaying(!musicPlaying)}
          className="fixed right-4 top-4 z-[90] grid h-11 w-11 place-items-center rounded-full transition-all duration-200 hover:scale-105 active:scale-95 sm:right-6 sm:top-6 sm:h-12 sm:w-12 border shadow-lg cursor-pointer"
          style={{
            background: "var(--invitation-decoration, rgba(255, 252, 246, 0.95))",
            color: "var(--invitation-text, #4A0B16)",
            borderColor: "var(--invitation-border, rgba(176, 138, 63, 0.6))",
            boxShadow: "0 10px 24px rgba(74, 11, 22, 0.16)",
          }}
          aria-label={musicPlaying ? "Pause music" : "Play music"}
        >
          {musicPlaying ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </button>
      )}

      {/* Hero Section */}
      <section id="hero" className="relative flex flex-col items-stretch overflow-hidden px-4 pt-24 pb-16 min-h-[92svh] justify-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0" style={{ backgroundImage: "radial-gradient(72% 64% at 50% 46%, rgba(250, 244, 232, 0.9), rgba(250, 244, 232, 0.45) 46%, transparent 74%), radial-gradient(60% 46% at 50% 40%, rgba(244, 226, 217, 0.35), transparent 68%)" }} />

        {/* Open Hero Typography Content (No blur card) */}
        <div className="relative z-20 w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center px-4 py-6">
          <p
            className="inline-flex items-center justify-center rounded-full px-6 py-2 text-[0.72rem] sm:text-[0.78rem] uppercase tracking-[0.38em] font-semibold transition-all duration-700"
            style={{
              background: "linear-gradient(135deg, rgba(74, 11, 22, 0.92) 0%, rgba(110, 16, 32, 0.92) 100%)",
              border: "1px solid rgba(212, 178, 94, 0.7)",
              boxShadow: "0 10px 24px rgba(74, 11, 22, 0.22), inset 0 1px 1px rgba(255, 243, 214, 0.25)",
              color: "#F7E7C4",
              fontFamily: FONT_HEAD,
              opacity: mounted ? 1 : 0.9,
              transform: mounted ? "translateY(0)" : "translateY(-6px)",
              transitionDelay: "0.1s",
            }}
          >
            {config.coverTitle || "The Homecoming Reception of"}
          </p>
          
          <div className="my-5 sm:my-6">
            <span className="inline-flex items-center justify-center gap-2.5" style={{ width: "170px" }} aria-hidden="true">
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "var(--invitation-decoration, #B08A3F)" }} />
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, rgba(212, 178, 94, 0.9))" }} />
              <span className="relative grid h-4 w-4 shrink-0 rotate-45 place-items-center" style={{ border: "1px solid var(--invitation-border, #D4B25E)", background: "rgba(74, 11, 22, 0.75)" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--invitation-secondary, #C1263A)" }} />
              </span>
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, rgba(212, 178, 94, 0.9), transparent)" }} />
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "var(--invitation-decoration, #B08A3F)" }} />
            </span>
          </div>

          {/* Couple Image Before Names */}
          {showHeroImage && (
            <div className="my-6 mx-auto flex items-center justify-center">
              <img
                src={config.heroImage || "/velvet-homecoming/hero.webp"}
                alt={`${config.coupleNames[0]} & ${config.coupleNames[1]}`}
                className="mx-auto w-full max-w-[220px] sm:max-w-[260px] md:max-w-[290px] select-none transition-all duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] object-contain"
                style={{
                  filter: "drop-shadow(0 18px 30px rgba(74, 11, 22, 0.25))",
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? "translateY(0)" : "translateY(20px)",
                }}
                loading="eager"
              />
            </div>
          )}

          {/* Regal Headline Couple Names */}
          <h1
            className="flex flex-col items-center"
            style={{
              color: "var(--invitation-text, #380811)",
              fontFamily: FONT_HEAD,
              fontWeight: 700,
              fontSize: "clamp(2.6rem, 10vw, 4.6rem)",
              lineHeight: 1.08,
              letterSpacing: "0.03em",
              textShadow: "0 2px 14px rgba(74, 11, 22, 0.15)",
            }}
            aria-label={`${config.coupleNames[0]} & ${config.coupleNames[1]}`}
          >
            <span className="inline-block" style={{ color: "var(--invitation-text, #380811)" }}>
              {renderAnimatedLetters(config.coupleNames[0], 0.35)}
            </span>
            <span 
              className="my-1.5 leading-none transition-all duration-[0.7s]" 
              style={{ 
                color: "var(--invitation-secondary, #C1263A)", 
                fontFamily: FONT_SCRIPT, 
                fontStyle: "normal", 
                fontSize: "0.95em",
                fontWeight: 400,
                opacity: mounted ? 1 : 0.9,
                transform: mounted ? "scale(1)" : "scale(0.8)",
                transitionDelay: "0.65s"
              }}
            >
              &amp;
            </span>
            <span className="inline-block" style={{ color: "var(--invitation-text, #380811)" }}>
              {renderAnimatedLetters(config.coupleNames[1], 0.75)}
            </span>
          </h1>

          <div className="my-5 sm:my-6">
            <span className="inline-flex items-center justify-center gap-2.5" style={{ width: "170px" }} aria-hidden="true">
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "var(--invitation-decoration, #B08A3F)" }} />
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, rgba(212, 178, 94, 0.9))" }} />
              <span className="relative grid h-4 w-4 shrink-0 rotate-45 place-items-center" style={{ border: "1px solid var(--invitation-border, #D4B25E)", background: "rgba(74, 11, 22, 0.75)" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--invitation-secondary, #C1263A)" }} />
              </span>
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, rgba(212, 178, 94, 0.9), transparent)" }} />
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "var(--invitation-decoration, #B08A3F)" }} />
            </span>
          </div>

          <p 
            className="max-w-[42ch] text-[1.1rem] sm:text-[1.28rem] leading-relaxed italic transition-all duration-[1s]" 
            style={{ 
              color: "var(--invitation-secondary, #6D443B)", 
              fontFamily: FONT_SERIF,
              opacity: mounted ? 1 : 0,
              transform: mounted ? "translateY(0)" : "translateY(8px)",
              transitionDelay: "1.2s",
              textShadow: "0 1px 2px rgba(250, 244, 232, 0.8)"
            }}
          >
            A Cinematic Celebration of Love, Family, and New Beginnings
          </p>

          {config.displayDate ? (
            <p
              className="mt-7 sm:mt-9 text-3xl sm:text-4xl md:text-5xl font-bold transition-all duration-[1s]"
              style={{
                color: "var(--invitation-text, #380811)",
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                lineHeight: 1.15,
                opacity: mounted ? 1 : 0,
                transform: mounted ? "translateY(0)" : "translateY(10px)",
                transitionDelay: "1.35s"
              }}
            >
              {config.displayDate}
            </p>
          ) : (
            <>
              <p 
                className="mt-7 sm:mt-9 text-xs sm:text-sm tracking-[0.42em] uppercase font-bold transition-all duration-[0.9s]" 
                style={{ 
                  color: "var(--invitation-secondary, #8C6D2A)", 
                  fontFamily: FONT_HEAD,
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? "translateY(0)" : "translateY(8px)",
                  transitionDelay: "1.3s"
                }}
              >
                {weddingWeekday}
              </p>
              <p 
                className="text-3xl sm:text-4xl md:text-5xl font-bold mt-2 transition-all duration-[1s]" 
                style={{ 
                  color: "var(--invitation-text, #380811)", 
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  lineHeight: 1.15,
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? "translateY(0)" : "translateY(10px)",
                  transitionDelay: "1.4s"
                }}
              >
                {weddingDateLabel}
              </p>
            </>
          )}
          <p 
            className="mt-3 text-xs sm:text-sm uppercase tracking-[0.34em] font-bold transition-all duration-[0.9s]" 
            style={{ 
              color: "var(--invitation-secondary, #8C6D2A)", 
              fontFamily: FONT_HEAD,
              opacity: mounted ? 1 : 0,
              transitionDelay: "1.6s"
            }}
          >
            at {weddingTime}
          </p>
          <p 
            className="mt-3.5 max-w-[42ch] text-lg sm:text-xl md:text-2xl font-bold uppercase tracking-[0.14em] transition-all duration-[0.9s]" 
            style={{ 
              color: "var(--invitation-text, #380811)", 
              fontFamily: FONT_HEAD,
              fontWeight: 700,
              opacity: mounted ? 1 : 0,
              transitionDelay: "1.8s"
            }}
          >
            {eventLocation}
          </p>

          {/* Scroll indicator */}
          <div 
            className="mt-12 sm:mt-14 flex flex-col items-center gap-2 pointer-events-none transition-all duration-[1s] ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              opacity: mounted ? 1 : 0,
              transitionDelay: "2.1s"
            }}
          >
            <span className="text-[10px] tracking-[0.45em] uppercase font-semibold" style={{ color: "var(--invitation-secondary, rgba(140, 109, 42, 0.85))", fontFamily: FONT_HEAD }}>Scroll</span>
            <span aria-hidden="true" className="block w-px h-7" style={{ background: "linear-gradient(to bottom, #B08A3F, transparent)", transformOrigin: "top" }} />
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section id="story" className="relative z-10 py-16 sm:py-24 px-4 sm:px-8 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(circle at 12px 12px, rgba(176, 138, 63, 0.22) 1.5px, transparent 2px)", backgroundSize: "32px 32px" }} />
        
        {/* Frosted Glass Screen matching traditional style */}
        <div
          className="relative z-10 max-w-6xl mx-auto rounded-3xl p-6 sm:p-10 md:p-14 border"
          style={{
            background: "linear-gradient(135deg, rgba(255, 252, 245, 0.86) 0%, rgba(248, 238, 221, 0.72) 100%)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderColor: "var(--invitation-border, rgba(176, 138, 63, 0.45))",
            boxShadow: "0 20px 48px rgba(74, 11, 22, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.85)",
          }}
        >
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <div className="text-center md:text-left">
              <p className="tracking-[0.42em] uppercase text-xs font-semibold" style={{ color: "var(--invitation-secondary, #8C6D2A)", fontFamily: FONT_HEAD }}>
                Our Story
              </p>
              <div aria-hidden="true" className="h-px w-12 mt-3 mx-auto md:mx-0" style={{ background: "var(--invitation-decoration, #B08A3F)", opacity: 0.65 }} />
              <h2 
                className="mt-6 font-normal leading-[1.15] animate-foil-sheen" 
                style={{ 
                  backgroundImage: "var(--invitation-accent-gradient, linear-gradient(103deg, #4A0B16 0%, #4A0B16 24%, #6E1020 50%, #4A0B16 76%, #4A0B16 100%))", 
                  fontSize: "clamp(1.9rem, 4.5vw, 3.2rem)", 
                  fontFamily: FONT_HEAD, 
                  letterSpacing: "0.01em" 
                }}
              >
                Two Hearts, One Celebration
              </h2>

              {/* Dynamic Stories (1 or more short stories, no year) */}
              <div className="mt-8 space-y-6 text-left">
                {(config.timeline && config.timeline.length > 0 ? config.timeline : []).map((step, index) => (
                  <article
                    key={index}
                    className="relative pl-5 border-l-2 transition-transform duration-200"
                    style={{ borderColor: "var(--invitation-border, rgba(176, 138, 63, 0.55))" }}
                  >
                    {/* Decorative gold diamond marker */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-[5px] top-1.5 h-2 w-2 rotate-45"
                      style={{ background: "var(--invitation-secondary, #C1263A)", boxShadow: "0 0 6px rgba(193, 38, 58, 0.6)" }}
                    />
                    {step.year && step.year.trim() && (
                      <span className="block text-xs uppercase tracking-widest font-semibold mb-1" style={{ color: "var(--invitation-secondary, #C1263A)" }}>
                        {step.year}
                      </span>
                    )}
                    {step.title && (
                      <h3
                        className="text-lg sm:text-xl font-medium"
                        style={{ color: "var(--invitation-text, #4A0B16)", fontFamily: FONT_HEAD, fontSize: "1.25rem" }}
                      >
                        {step.title}
                      </h3>
                    )}
                    {step.desc && (
                      <p
                        className="mt-1.5 text-sm sm:text-base leading-relaxed italic"
                        style={{ color: "var(--invitation-secondary, #5B3A33)", fontFamily: FONT_SERIF, fontSize: "1.08rem", lineHeight: 1.65 }}
                      >
                        {step.desc}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {/* Story graphic illustration */}
            <div className="relative mx-auto flex items-center justify-center" style={{ width: "min(380px, 100%)", aspectRatio: "1 / 1" }}>
              <img
                src={config.storyPhoto1 || "/velvet-homecoming/story.webp"}
                alt="Our Story illustration"
                className="w-full h-full object-contain select-none transition-transform duration-700 hover:scale-105"
                style={{ filter: "drop-shadow(0 18px 30px rgba(74, 11, 22, 0.22))" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Countdown Section */}
      <section id="countdown-block" className="py-12 px-6 relative z-10">
        <div 
          className="max-w-2xl mx-auto rounded-[24px] border p-8 sm:p-10 text-center" 
          style={{ 
            background: "linear-gradient(160deg, rgba(255, 253, 248, 0.82), rgba(248, 238, 221, 0.72))", 
            backdropFilter: "blur(14px)", 
            WebkitBackdropFilter: "blur(14px)",
            border: "1.5px solid var(--invitation-border, rgba(176, 138, 63, 0.55))", 
            boxShadow: "0 24px 50px -28px rgba(90,14,28,0.22), 0 0 34px -18px rgba(176, 138, 63, 0.4)" 
          }}
        >
          <CardFrameCorners size={14} />
          <p className="text-[10px] tracking-[0.45em] uppercase font-bold text-[#8C6D2A]" style={{ fontFamily: FONT_HEAD }}>
            {config.countdownTitle || "Counting Down"}
          </p>
          <h2 
            className="text-2xl sm:text-3xl font-bold mt-2 animate-foil-sheen" 
            style={{ 
              backgroundImage: "var(--invitation-accent-gradient, linear-gradient(103deg, #4A0B16 0%, #4A0B16 24%, #6E1020 50%, #4A0B16 76%, #4A0B16 100%))",
              fontFamily: FONT_HEAD
            }}
          >
            Counting the Days
          </h2>
          <p className="mt-1 text-xs italic text-[#8A625A] mb-6">Until we welcome you to the celebration</p>
          
          <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
            {[{ label: "Days", val: timeLeft.days }, { label: "Hours", val: timeLeft.hours }, { label: "Minutes", val: timeLeft.minutes }, { label: "Seconds", val: timeLeft.seconds }].map(item => (
              <div 
                key={item.label} 
                className="py-4 sm:py-5 px-1 rounded-2xl border transition-transform duration-300 hover:-translate-y-1" 
                style={{ 
                  background: "linear-gradient(135deg, rgba(255, 246, 214, 0.75) 0%, rgba(247, 224, 168, 0.5) 45%, rgba(218, 168, 85, 0.35) 100%)",
                  border: "1.5px solid var(--invitation-border, rgba(197, 155, 75, 0.55))",
                  boxShadow: "inset 0 1px 2px rgba(255, 255, 255, 0.9), 0 8px 20px rgba(74, 11, 22, 0.12)"
                }}
              >
                <span className="block text-2xl sm:text-4xl font-bold tabular-nums text-[#4A0B16]" style={{ fontFamily: FONT_HEAD }}>
                  {String(item.val).padStart(2, "0")}
                </span>
                <span className="block text-[9px] uppercase tracking-[0.24em] mt-1 text-[#8A625A] font-semibold" style={{ fontFamily: FONT_HEAD }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Schedule of Events section commented out for now
      <FeaturedWeddingSchedule
        events={config.events}
        theme="velvet"
        headingFont={FONT_HEAD}
        isCustomerContent={config.contentMode === "customer"}
      />
      */}

      {/* When & Where Section */}
      <section id="when-and-where" className="py-16 sm:py-20 px-4 relative z-10">
        <div className="mb-10 text-center sm:mb-14">
          <p className="mb-2 text-[0.68rem] uppercase tracking-[0.46em] font-bold" style={{ color: "var(--invitation-secondary, #8C6D2A)", fontFamily: FONT_HEAD }}>
            Date &amp; Venue
          </p>
          <h2 
            className="mx-auto w-fit leading-tight text-3xl sm:text-4xl md:text-5xl italic animate-foil-sheen" 
            style={{ 
              backgroundImage: "var(--invitation-accent-gradient, linear-gradient(103deg, #4A0B16 0%, #4A0B16 24%, #6E1020 50%, #4A0B16 76%, #4A0B16 100%))", 
              letterSpacing: "0.01em",
              fontFamily: FONT_HEAD
            }}
          >
            When &amp; Where
          </h2>
          <div className="mt-4">
            <span className="inline-flex items-center justify-center gap-2" style={{ width: "200px" }} aria-hidden="true">
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "var(--invitation-decoration, #B08A3F)" }} />
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, rgba(212, 178, 94, 0.9))" }} />
              <span className="relative grid h-3.5 w-3.5 shrink-0 rotate-45 place-items-center" style={{ border: "1px solid var(--invitation-border, #D4B25E)", background: "rgba(74, 11, 22, 0.65)" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--invitation-secondary, #C1263A)" }} />
              </span>
              <span className="h-px flex-1" style={{ background: "linear-gradient(90deg, rgba(212, 178, 94, 0.9), transparent)" }} />
              <span className="h-1 w-1 shrink-0 rotate-45" style={{ background: "var(--invitation-decoration, #B08A3F)" }} />
            </span>
          </div>
        </div>

        
<div className="mx-auto max-w-3xl flex flex-col gap-8">
          {/* Gathering Box */}
          {config.events.filter((event) => event === primaryEvent).map((event, index) => (
            <article 
              key={`${event.title}-${index}`} 
              className="relative rounded-[24px] border p-8 text-center sm:p-11" 
              style={{ 
                background: "linear-gradient(160deg, rgba(255, 253, 248, 0.82), rgba(248, 238, 221, 0.72))", 
                backdropFilter: "blur(14px)", 
                WebkitBackdropFilter: "blur(14px)",
                border: "1.5px solid var(--invitation-border, rgba(176, 138, 63, 0.55))", 
                boxShadow: "0 24px 50px -28px rgba(90,14,28,0.22), 0 0 34px -18px rgba(176, 138, 63, 0.4)" 
              }}
            >
              <CardFrameCorners size={14} />
              <div className="mx-auto mb-3 flex items-center justify-center">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D4B25E]/60 bg-[#4A0B16]/10 text-[#4A0B16] shadow-inner">
                  <Clock className="h-5 w-5 text-[#C1263A]" />
                </span>
              </div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.38em]" style={{ color: "var(--invitation-secondary, #C1263A)", fontFamily: FONT_HEAD }}>
                The Celebration
              </p>
              <h3 
                className="mb-5 text-2xl font-bold sm:text-3xl animate-foil-sheen" 
                style={{ 
                  backgroundImage: "var(--invitation-accent-gradient, linear-gradient(103deg, #4A0B16 0%, #4A0B16 24%, #6E1020 50%, #4A0B16 76%, #4A0B16 100%))",
                  fontFamily: FONT_HEAD,
                  letterSpacing: "0.03em"
                }}
              >
                {event.title}
              </h3>
              
              <div className="mx-auto my-4 h-px w-24" style={{ background: "linear-gradient(90deg, transparent, rgba(176, 138, 63, 0.8), transparent)" }} />

              <div className="flex flex-col items-center justify-center gap-3.5 text-base sm:text-lg" style={{ fontFamily: FONT_SERIF }}>
                <p className="flex items-center justify-center gap-2.5 text-lg sm:text-xl font-bold text-[#380811]">
                  <Calendar className="h-5 w-5 text-[#C1263A]" /> {config.displayDate || `${weddingWeekday}, ${weddingDateLabel}`}
                </p>
                <p className="flex items-center justify-center gap-2.5 text-base sm:text-lg font-bold text-[#8C6D2A]">
                  <Clock className="h-5 w-5 text-[#C1263A]" /> {event.time || weddingTime}
                </p>
                {index === 0 && config.dressCode?.trim() && (
                  <p className="text-base sm:text-lg font-bold text-[#380811]">
                    Dress code: {config.dressCode.trim()}
                  </p>
                )}
              </div>

              {index === 0 && (
                <div className="mt-8">
                  <a
                    href={calUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-white shadow-xl cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95"
                    style={{ 
                      background: "var(--invitation-decoration, linear-gradient(135deg, #4A0B16 0%, #6E1020 100%))",
                      fontFamily: FONT_HEAD,
                      letterSpacing: "0.2em",
                      boxShadow: "0 10px 24px rgba(74, 11, 22, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.25)"
                    }}
                  >
                    <Calendar className="h-4 w-4 text-[#D4B25E]" /> Add to Calendar
                  </a>
                </div>
              )}
            </article>
          ))}

          {/* Location with Map Card */}
          <LuxuryVenueMap
            location={eventLocation}
            venueTitle="Location & Directions"
            theme="velvet"
            fontHead={FONT_HEAD}
            mapUrl={config.mapUrl || "https://maps.app.goo.gl/r5DB5rNSiEspysdL6?g_st=ic"}
          />
        </div>
      </section>

      {/* Gallery Section & Lightbox Modal commented out for now
      <section id="gallery" className="py-16 sm:py-20 px-6 sm:px-8 border-t relative z-10" style={{ borderColor: "var(--invitation-border, rgba(176, 138, 63, 0.25))" }}>
        <div className="max-w-4xl mx-auto">
          <p className="text-[10px] tracking-[0.45em] uppercase font-bold text-[#8C6D2A] mb-2" style={{ fontFamily: FONT_HEAD }}>
            Reels From Our Story
          </p>
          <h2 className="text-3xl sm:text-4xl italic mb-10 text-[#4A0B16]" style={{ fontFamily: FONT_HEAD }}>
            Captured Moments
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
            {config.galleryImages.map((img, idx) => (
              <div 
                key={idx} 
                onClick={() => setSelectedImage(img)}
                className="overflow-hidden rounded-2xl border aspect-[3/4] relative group cursor-pointer shadow-md transition-all duration-500 hover:shadow-2xl hover:scale-[1.02]" 
                style={{ borderColor: "var(--invitation-border, rgba(176, 138, 63, 0.45))" }}
              >
                <img
                  src={img}
                  alt={`Gallery photo ${idx + 1}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-end p-4">
                  <span className="text-[11px] font-semibold text-white tracking-widest uppercase" style={{ fontFamily: FONT_HEAD }}>
                    View Photo
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selectedImage && (
        <div 
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedImage(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute top-6 right-6 h-11 w-11 rounded-full border border-white/30 bg-black/50 text-white flex items-center justify-center hover:bg-black/80 transition-all cursor-pointer"
            aria-label="Close photo preview"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={selectedImage}
            alt="Preview"
            className="max-h-[85vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl border border-white/20"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
      */}

      {/* RSVP Section commented out for now
      <section id="rsvp" className="relative py-16 sm:py-20 px-6 sm:px-8 border-t z-10" style={{ borderColor: "var(--invitation-border, rgba(176, 138, 63, 0.25))" }}>
        <GuestPersonalization guestName={guestName} className="mb-6" />
        <div className="max-w-xl mx-auto">
          <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-[#C1263A] mb-2" style={{ fontFamily: FONT_HEAD }}>
            Kindly Reply
          </p>
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-[0.24em]" style={{color: "var(--invitation-secondary, #B08A3F)"}}>Celebrate With Us</p>
<h2 className="text-3xl sm:text-4xl italic mb-8 text-[#4A0B16]" style={{ fontFamily: FONT_HEAD }}>
            Will You Join Us?
          </h2>
<p className="mb-3 text-center text-sm italic" style={{color: "var(--invitation-text, #4A0B16)"}}>Kindly respond to assist our preparations.</p>
          {formattedRsvpDeadline && <p className="mb-5 text-center text-sm font-semibold text-[#6E1020]">RSVP before {formattedRsvpDeadline}</p>}
          
          {submitted ? (
            <div 
              className="rounded-[24px] border px-6 py-12 text-center" 
              style={{ 
                background: "linear-gradient(160deg, rgba(255, 253, 248, 0.82), rgba(248, 238, 221, 0.72))", 
                backdropFilter: "blur(14px)", 
                WebkitBackdropFilter: "blur(14px)",
                border: "1.5px solid var(--invitation-border, rgba(176, 138, 63, 0.55))", 
                boxShadow: "0 24px 50px -28px rgba(90,14,28,0.22), 0 0 34px -18px rgba(176, 138, 63, 0.4)" 
              }}
            >
              <CardFrameCorners size={14} />
              <span className="text-4xl">💌</span>
              <p className="text-xl font-bold mt-4 text-[#4A0B16]" style={{ fontFamily: FONT_HEAD }}>RSVP Received!</p>
              <p className="mt-2 text-sm text-[#5B3A33]">We would be truly honoured by your presence.</p>
            </div>
          ) : (
            <form 
              onSubmit={handleRsvpSubmit} 
              className="space-y-4 text-left p-7 sm:p-9 rounded-[24px] border"
              style={{
                background: "linear-gradient(160deg, rgba(255, 253, 248, 0.84), rgba(248, 238, 221, 0.74))",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                borderColor: "var(--invitation-border, rgba(176, 138, 63, 0.5))",
                boxShadow: "0 20px 45px -25px rgba(90,14,28,0.2)"
              }}
            >

              <input
                type="text"
                name="guestName"
                placeholder="Your Full Name"
                required
                defaultValue={guestName}
                readOnly={Boolean(guestName)}
                className="w-full rounded-xl border px-4 py-3.5 text-sm outline-none bg-white/85 focus:bg-white shadow-sm"
                style={{ borderColor: "var(--invitation-border, rgba(176, 138, 63, 0.45))", fontFamily: FONT_SANS }}
              />
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRsvpStatus("accept")}
                  className={`rounded-xl border px-4 py-3.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-sm ${rsvpStatus === "accept" ? "text-white bg-[#4A0B16]" : "bg-white/70 hover:bg-white"}`}
                  style={{ 
                    borderColor: rsvpStatus === "accept" ? "var(--invitation-text, #4A0B16)" : "rgba(176, 138, 63, 0.35)",
                    fontFamily: FONT_HEAD,
                    letterSpacing: "0.15em"
                  }}
                >
                  ✓ Attending
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpStatus("decline")}
                  className={`rounded-xl border px-4 py-3.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-sm ${rsvpStatus === "decline" ? "text-white bg-[#4A0B16]" : "bg-white/70 hover:bg-white"}`}
                  style={{ 
                    borderColor: rsvpStatus === "decline" ? "var(--invitation-text, #4A0B16)" : "rgba(176, 138, 63, 0.35)",
                    fontFamily: FONT_HEAD,
                    letterSpacing: "0.15em"
                  }}
                >
                  ✕ Declining
                </button>
              </div>


              {rsvpStatus === "accept" && <ExtraRsvpFields questions={config.rsvpQuestions} />}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-bold uppercase tracking-widest text-white shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.02] active:scale-95"
                style={{ 
                  background: "var(--invitation-decoration, linear-gradient(135deg, #4A0B16 0%, #6E1020 100%))",
                  fontFamily: FONT_HEAD,
                  letterSpacing: "0.22em",
                  boxShadow: "0 10px 24px rgba(74, 11, 22, 0.35)"
                }}
              >
                <Send className="h-4 w-4 text-[#D4B25E]" /> Send RSVP
              </button>
            </form>
          )}
        </div>
      </section>
      */}

      {/* Footer */}
      <footer className="py-12 text-center text-xs tracking-widest border-t relative z-10" style={{ borderColor: "var(--invitation-border, rgba(176, 138, 63, 0.2))", color: "var(--invitation-secondary, #8c6d2a)" }}>
        <p className="uppercase italic" style={{ fontFamily: FONT_SERIF, fontSize: "1.05rem" }}>With love</p>
        <p className="mt-2 font-bold text-[#4A0B16] text-sm tracking-[0.16em] uppercase" style={{ fontFamily: FONT_HEAD }}>
          {config.coupleNames[0]} &amp; {config.coupleNames[1]}
        </p>
      </footer>

      {/* Scroll-following companion butterflies */}
      <div className="fixed inset-0 pointer-events-none z-[90] overflow-hidden">
        {/* Left butterfly */}
        <div
          className="absolute left-3 top-[30%] sm:left-6"
          style={{
            width: "30px",
            height: "30px",
            transform: "rotate(-12deg) scale(0.9)",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-full h-full animate-butterfly"
            style={{
              "--bx": "0px",
              "--by": "0px",
              "--br": "-12deg",
              "--bs": "0.9",
            } as React.CSSProperties}
            fill="#dcae63"
            fillOpacity="0.8"
          >
            <g className="animate-butterfly-left-wing" style={{ transformOrigin: "12px 12px" }}>
              <path d="M 12,12 C 12,2 2,2 2,12 C 2,22 12,22 12,12 Z" />
              <path d="M 12,12 C 4,20 -4,14 -2,26 C 0,38 12,26 12,12 Z" />
            </g>
            <g className="animate-butterfly-right-wing" style={{ transformOrigin: "12px 12px" }}>
              <path d="M 12,12 C 12,22 22,22 22,12 C 22,2 12,2 12,12 Z" />
              <path d="M 12,12 C 20,20 28,14 26,26 C 24,38 12,26 12,12 Z" />
            </g>
            <line x1="12" y1="10" x2="7" y2="0" stroke="#dcae63" strokeWidth="0.8" />
            <line x1="12" y1="10" x2="17" y2="0" stroke="#dcae63" strokeWidth="0.8" />
          </svg>
        </div>

        {/* Right butterfly */}
        <div
          className="absolute right-3 top-[60%] sm:right-6"
          style={{
            width: "28px",
            height: "28px",
            transform: "rotate(15deg) scale(0.8)",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-full h-full animate-butterfly"
            style={{
              "--bx": "0px",
              "--by": "0px",
              "--br": "15deg",
              "--bs": "0.8",
            } as React.CSSProperties}
            fill="#dcae63"
            fillOpacity="0.75"
          >
            <g className="animate-butterfly-left-wing" style={{ transformOrigin: "12px 12px" }}>
              <path d="M 12,12 C 12,2 2,2 2,12 C 2,22 12,22 12,12 Z" />
              <path d="M 12,12 C 4,20 -4,14 -2,26 C 0,38 12,26 12,12 Z" />
            </g>
            <g className="animate-butterfly-right-wing" style={{ transformOrigin: "12px 12px" }}>
              <path d="M 12,12 C 12,22 22,22 22,12 C 22,2 12,2 12,12 Z" />
              <path d="M 12,12 C 20,20 28,14 26,26 C 24,38 12,26 12,12 Z" />
            </g>
            <line x1="12" y1="10" x2="7" y2="0" stroke="#dcae63" strokeWidth="0.8" />
            <line x1="12" y1="10" x2="17" y2="0" stroke="#dcae63" strokeWidth="0.8" />
          </svg>
        </div>
      </div>
    </div>
  );
}
