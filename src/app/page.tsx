"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import VelvetHomecoming from "@/components/templates/VelvetHomecoming";
import { normalizeGuestName } from "@/components/templates/GuestPersonalization";
import { makeWhatsappRsvpLink, readRsvpAnswers } from "@/components/templates/ExtraRsvpFields";
import { ROYAL_HOMECOMING_CONFIG } from "@/data/royalHomecomingConfig";

interface GuestWish {
  id: number;
  name: string;
  message: string;
  date: string;
}

function normalizeInvitationDate(value: string) {
  const trimmedValue = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedValue)) return `${trimmedValue}T00:00:00+05:30`;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(trimmedValue)) return `${trimmedValue}+05:30`;
  return trimmedValue;
}

function formatInvitationDate(value: string, options: Intl.DateTimeFormatOptions) {
  const date = new Date(normalizeInvitationDate(value));
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "Asia/Colombo" }).format(date);
}

function calculateTimeLeft(weddingDate: string) {
  const target = new Date(normalizeInvitationDate(weddingDate)).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const distance = Math.max(target - Date.now(), 0);
  return {
    days: Math.floor(distance / (1000 * 60 * 60 * 24)),
    hours: Math.floor((distance / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((distance / (1000 * 60)) % 60),
    seconds: Math.floor((distance / 1000) % 60),
  };
}

function GoldParticlesCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!active) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const colors = ["#dcae63", "#e8c97a", "#f0d896", "#c99a48", "#b8852e"];
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setCanvasSize();

    const particles = Array.from({ length: 35 }, () => ({
      x: Math.random() * canvas.width,
      y: canvas.height + Math.random() * canvas.height * 0.3,
      size: 2 + Math.random() * 5,
      speedX: -0.4 + Math.random() * 0.8,
      speedY: -(0.6 + Math.random() * 1.2),
      alpha: 0.4 + Math.random() * 0.5,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const handleResize = () => {
      setCanvasSize();
      for (const p of particles) {
        if (p.x > canvas.width) p.x = Math.random() * canvas.width;
        if (p.y > canvas.height + canvas.height * 0.3) {
          p.y = canvas.height + Math.random() * canvas.height * 0.3;
        }
      }
    };

    const tick = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.y < -20 || p.x < -20 || p.x > w + 20) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("resize", handleResize);
    tick();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 30,
        pointerEvents: "none",
        opacity: active ? 1 : 0,
        transition: "opacity 1.2s ease",
      }}
    />
  );
}

function RoyalHomecomingOpeningGate({
  opened,
  onOpen,
}: {
  opened: boolean;
  onOpen: () => void;
}) {
  const [isOpening, setIsOpening] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const config = ROYAL_HOMECOMING_CONFIG;

  return (
    <div
      className={`opening-gate ${opened ? "opening-gate--opened" : ""}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 80,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transition: "transform 1.2s cubic-bezier(0.77, 0, 0.175, 1), opacity 1.2s ease",
        transform: opened ? "translateY(-100%)" : "translateY(0)",
        opacity: opened ? 0 : 1,
        overflow: "hidden",
        backgroundColor: "#1C0509",
      }}
      aria-hidden={opened}
    >
      <video
        ref={videoRef}
        src={config.introVideoUrl}
        poster={config.introVideoPoster}
        muted
        playsInline
        preload="none"
        className="absolute inset-0 h-full w-full object-cover z-0"
        onEnded={onOpen}
      />

      {/* Gradient and Border Overlays */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[26vh] z-[1]"
        style={{ background: "linear-gradient(180deg, rgba(10, 10, 15, 0.78), transparent)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[36vh] z-[1]"
        style={{ background: "linear-gradient(0deg, rgba(10, 10, 15, 0.85), transparent)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-7 z-[1]"
        style={{ border: "1px solid rgba(176, 138, 63, 0.32)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 inset-y-0 z-[1]"
        style={{ background: "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(10, 10, 15, 0.45) 100%)" }}
      />

      {/* Subtle Skip button visible while video is actively playing */}
      {isOpening && !opened && (
        <button
          type="button"
          onClick={onOpen}
          className="absolute top-5 right-5 z-20 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold tracking-widest uppercase transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md"
          style={{
            background: "rgba(0, 0, 0, 0.45)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            color: "#FFF0DF",
            boxShadow: "0 4px 14px rgba(0, 0, 0, 0.35)",
          }}
          aria-label="Skip opening animation"
        >
          Skip &rarr;
        </button>
      )}

      {/* Clickable Content Overlay */}
      <button
        type="button"
        aria-label="Tap to open the invitation"
        className={`absolute inset-0 flex h-full w-full cursor-pointer flex-col items-center justify-between px-6 py-10 text-center sm:py-14 z-10 transition-opacity duration-700 ${
          isOpening ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        onClick={() => {
          setIsOpening(true);
          const v = videoRef.current;
          if (v) {
            v.play().catch(() => {
              onOpen();
            });
            const durationSec = v.duration && !Number.isNaN(v.duration) && v.duration > 0 ? v.duration : 15;
            const fallbackMs = Math.max(durationSec * 1000 + 800, 5000);
            const timer = setTimeout(() => {
              onOpen();
            }, fallbackMs);
            v.onended = () => {
              clearTimeout(timer);
              onOpen();
            };
          } else {
            onOpen();
          }
        }}
      >
        <span
          className="relative z-[1] text-[0.72rem] uppercase tracking-[0.45em]"
          style={{
            fontFamily: "'Cinzel', Georgia, serif",
            fontWeight: 600,
            color: "#D4AF37",
            textShadow: "0 2px 10px rgba(0, 0, 0, 0.7)",
          }}
        >
          An Invitation
        </span>
        <span aria-hidden="true" />
        <div className="relative z-[1] flex flex-col items-center gap-3">
          <h2
            className="leading-tight text-white"
            style={{
              fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif",
              fontStyle: "normal",
              fontWeight: 600,
              fontSize: "clamp(2.1rem, 8.5vw, 3.6rem)",
              letterSpacing: "0.02em",
              textShadow: "0 8px 24px rgba(0, 0, 0, 0.85), 0 0 12px rgba(212, 175, 55, 0.25)",
            }}
          >
            {config.coupleNames[0]}{" "}
            <span
              style={{
                color: "#D4AF37",
                fontFamily: "'Pinyon Script', 'Great Vibes', cursive",
                fontStyle: "normal",
                fontSize: "1.25em",
                marginInline: "0.25em",
                textShadow: "0 0 16px rgba(212, 175, 55, 0.65), 0 2px 8px rgba(0, 0, 0, 0.8)",
              }}
            >
              &amp;
            </span>{" "}
            {config.coupleNames[1]}
          </h2>

          <div
            className="my-0.5 h-px w-20"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.85), transparent)",
            }}
          />

          <p
            style={{
              fontFamily: "'Cinzel', Georgia, serif",
              textTransform: "uppercase",
              letterSpacing: "0.22em",
              fontWeight: 600,
              color: "#E5C07B",
              fontSize: "clamp(0.82rem, 3.2vw, 1.05rem)",
              textShadow: "0 4px 14px rgba(0, 0, 0, 0.85)",
            }}
          >
            {formatInvitationDate(config.weddingDate, { day: "numeric", month: "long", year: "numeric" })}
          </p>

          <span
            className="mt-3 inline-flex items-center gap-2 rounded-full px-7 py-3 text-[0.68rem] uppercase tracking-[0.3em] font-bold cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl"
            style={{
              background: "linear-gradient(135deg, #D4AF37 0%, #FFF3CC 50%, #B8860B 100%)",
              color: "#2A1D0B",
              border: "1px solid rgba(255, 240, 200, 0.8)",
              boxShadow: "0 10px 26px rgba(184, 134, 11, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.6)",
              fontFamily: "'Cinzel', Georgia, serif",
            }}
          >
            Tap to Enter
          </span>
        </div>
      </button>
    </div>
  );
}

function RoyalHomecomingPageContent() {
  const searchParams = useSearchParams();
  const guestName = normalizeGuestName(searchParams.get("g") || searchParams.get("guest"));
  const isEmbed = searchParams.get("embed") === "1";
  const config = ROYAL_HOMECOMING_CONFIG;

  const [invitationOpened, setInvitationOpened] = useState(isEmbed);
  const [animActive, setAnimActive] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(config.weddingDate));

  const [rsvpStatus, setRsvpStatus] = useState<"accept" | "decline" | null>(null);
  const [guestCount, setGuestCount] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const [wishes, setWishes] = useState<GuestWish[]>([]);
  const [wishName, setWishName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [wishSent, setWishSent] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(config.weddingDate));
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(config.weddingDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [config.weddingDate]);

  useEffect(() => {
    if (invitationOpened && !isEmbed) {
      const timer = setTimeout(() => setAnimActive(true), 800);
      return () => clearTimeout(timer);
    }
  }, [invitationOpened, isEmbed]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.35;
    if (musicPlaying) {
      audio.play().catch(() => {
        setMusicPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [musicPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  const handleOpen = () => {
    setInvitationOpened(true);
    if (audioRef.current && !isEmbed) {
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const handleRsvpSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget as HTMLFormElement);
    const submittedGuestName = normalizeGuestName(String(formData.get("guestName") || ""));
    const rsvpGuestName = guestName || submittedGuestName;
    if (!rsvpStatus || !rsvpGuestName || submitted) return;

    const questions = config.rsvpQuestions || [];
    const answers = rsvpStatus === "accept" ? readRsvpAnswers(formData, questions) : {};
    const guestStatus = rsvpStatus === "accept" ? "Attending" : "Declined";

    if (config.rsvpDelivery === "whatsapp" && config.rsvpWhatsappNumber) {
      const whatsappUrl = makeWhatsappRsvpLink(
        config.rsvpWhatsappNumber,
        rsvpGuestName,
        guestStatus,
        questions,
        answers,
      );
      if (whatsappUrl) {
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        setSubmitted(true);
        return;
      }
    }

    const newGuest = {
      name: rsvpGuestName,
      count: guestCount,
      status: guestStatus,
      answers,
    };
    const saved = localStorage.getItem("royal_homecoming_guests");
    const currentGuests = saved ? JSON.parse(saved) : [];
    localStorage.setItem("royal_homecoming_guests", JSON.stringify([newGuest, ...currentGuests]));
    setSubmitted(true);
  };

  const handleWishSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!wishName.trim() || !wishMessage.trim()) return;
    const newWish: GuestWish = {
      id: Date.now(),
      name: wishName.trim(),
      message: wishMessage.trim(),
      date: new Date().toLocaleDateString(),
    };
    setWishes((prev) => [newWish, ...prev]);
    setWishName("");
    setWishMessage("");
    setWishSent(true);
    setTimeout(() => setWishSent(false), 2200);
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "radial-gradient(circle at top, rgba(255,255,255,0.06), transparent 30%), linear-gradient(180deg, #1f060a 0%, #0d0204 100%)",
        color: "#f5dfc3",
      }}
    >
      <audio ref={audioRef} src={config.musicUrl} loop preload="none" style={{ display: "none" }} />
      {!isEmbed && <GoldParticlesCanvas active={animActive} />}
      {!isEmbed && <RoyalHomecomingOpeningGate opened={invitationOpened} onOpen={handleOpen} />}

      <VelvetHomecoming
        isEmbed={isEmbed}
        guestName={guestName}
        config={config}
        timeLeft={timeLeft}
        wishes={wishes}
        rsvpStatus={rsvpStatus}
        setRsvpStatus={setRsvpStatus}
        guestCount={guestCount}
        setGuestCount={setGuestCount}
        submitted={submitted}
        handleRsvpSubmit={handleRsvpSubmit}
        wishName={wishName}
        setWishName={setWishName}
        wishMessage={wishMessage}
        setWishMessage={setWishMessage}
        handleWishSubmit={handleWishSubmit}
        wishSent={wishSent}
        musicPlaying={musicPlaying}
        setMusicPlaying={setMusicPlaying}
        showCouplePhoto={true}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#1C0509] text-[#f5dfc3]">
          Loading Engagement Invitation...
        </div>
      }
    >
      <RoyalHomecomingPageContent />
    </Suspense>
  );
}
