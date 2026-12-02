"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { LexiMood } from "@/lib/lexi";
import { cn } from "@/lib/utils";

export type LexiAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type LexiReactionType = "pet" | "treat" | "super";

export interface LexiAvatarProps {
  mood?: LexiMood;
  size?: LexiAvatarSize;
  animated?: boolean;
  className?: string;
  label?: string;
  interactive?: boolean;
  onInteract?: () => void;
  onHoldPet?: () => void;
  reaction?: LexiReactionType | null;
  reactionNonce?: number;
  bondLevel?: number;
  streakGuard?: boolean;
}

const SIZE_CLASSES: Record<LexiAvatarSize, string> = {
  xs: "h-9 w-9",
  sm: "h-11 w-11",
  md: "h-14 w-14",
  lg: "h-20 w-20",
  xl: "h-24 w-24",
};

const MOOD_BACKDROP: Record<
  LexiMood,
  { ring: string; glow: string; tagAccent: string }
> = {
  sleepy: {
    ring: "border-[#70BCFF]/25 bg-[#0A84FF]/[0.08]",
    glow: "rgba(10, 132, 255, 0.14)",
    tagAccent: "#5BA4E6",
  },
  alert: {
    ring: "border-[#0A84FF]/35 bg-[#0A84FF]/[0.12]",
    glow: "rgba(10, 132, 255, 0.22)",
    tagAccent: "#0A84FF",
  },
  happy: {
    ring: "border-[#30D158]/40 bg-[#30D158]/[0.13]",
    glow: "rgba(48, 209, 88, 0.24)",
    tagAccent: "#30D158",
  },
  restless: {
    ring: "border-[#FF9F0A]/40 bg-[#FF9F0A]/[0.13]",
    glow: "rgba(255, 159, 10, 0.24)",
    tagAccent: "#FF9F0A",
  },
};

/**
 * Rottweiler guardian avatar ("Lexi") powered by the official Lexi shield badge
 * with mood-reactive aura, bond accents, and 60fps GPU-composited micro-animations.
 */
export function LexiAvatar({
  mood = "alert",
  size = "md",
  animated = true,
  className,
  label,
  interactive = false,
  onInteract,
  onHoldPet,
  reaction = null,
  reactionNonce = 0,
  bondLevel,
  streakGuard = false,
}: LexiAvatarProps) {
  const [holdHappyGlow, setHoldHappyGlow] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const holdReleaseTimerRef = useRef<number | null>(null);
  const holdTriggeredRef = useRef(false);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
      if (holdReleaseTimerRef.current !== null) {
        window.clearTimeout(holdReleaseTimerRef.current);
      }
    };
  }, []);

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handlePointerDown = () => {
    if (!interactive) return;
    clearHoldTimer();
    if (holdReleaseTimerRef.current !== null) {
      window.clearTimeout(holdReleaseTimerRef.current);
      holdReleaseTimerRef.current = null;
    }
    holdTriggeredRef.current = false;
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      holdTriggeredRef.current = true;
      setHoldHappyGlow(true);
      onHoldPet?.();
    }, 550);
  };

  const handlePointerEnd = () => {
    if (!interactive) return;
    clearHoldTimer();
    if (holdTriggeredRef.current) {
      if (holdReleaseTimerRef.current !== null) {
        window.clearTimeout(holdReleaseTimerRef.current);
      }
      holdReleaseTimerRef.current = window.setTimeout(() => {
        setHoldHappyGlow(false);
        holdReleaseTimerRef.current = null;
      }, 950);
    }
  };

  const handleButtonClick = () => {
    if (holdTriggeredRef.current) {
      holdTriggeredRef.current = false;
      return;
    }
    onInteract?.();
  };

  const basePalette = MOOD_BACKDROP[mood];
  const palette = holdHappyGlow
    ? {
        ring: "border-[#FFD18C]/55 bg-[#FF9F0A]/[0.14]",
        glow: "rgba(255, 190, 92, 0.34)",
        tagAccent: basePalette.tagAccent,
      }
    : streakGuard
      ? {
          ring: "border-[#FF9F0A]/50 bg-[#FF9F0A]/[0.12]",
          glow: "rgba(255, 159, 10, 0.28)",
          tagAccent: "#FF9F0A",
        }
      : typeof bondLevel === "number" && bondLevel >= 3
        ? {
            ring: "border-[#F59E0B]/45 bg-[#F59E0B]/[0.10]",
            glow: basePalette.glow,
            tagAccent: "#FCD34D",
          }
        : basePalette;

  const rootAnimClass = animated
    ? holdHappyGlow
      ? "lexi-hold-pet"
      : mood === "sleepy"
        ? "lexi-avatar-sleepy"
        : mood === "happy"
          ? "lexi-avatar-happy"
          : mood === "restless"
            ? "lexi-avatar-restless"
            : "lexi-avatar-alert"
    : "";

  const reactionAnimClass =
    reaction === "super"
      ? "lexi-react-super"
      : reaction === "treat"
        ? "lexi-react-treat"
        : reaction === "pet"
          ? "lexi-react-pet"
          : "";

  const containerClassName = cn(
    "group relative inline-flex shrink-0 items-center justify-center rounded-2xl border select-none transform-gpu overflow-visible transition-[transform,colors,border-color,background-color,box-shadow]",
    palette.ring,
    SIZE_CLASSES[size],
    interactive &&
      "touch-manipulation cursor-pointer hover:scale-[1.04] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] focus-visible:ring-offset-1 focus-visible:ring-offset-transparent",
    className
  );

  const innerContent = (
    <>
      {/* Soft radial aura behind Lexi */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      >
        <span
          className={cn(
            "pointer-events-none absolute inset-1 rounded-full transform-gpu",
            animated && (mood === "happy" || holdHappyGlow) && "lexi-happy-aura"
          )}
          style={{
            background: `radial-gradient(circle, ${palette.glow} 0%, transparent 72%)`,
          }}
        />
      </span>

      {/* Floating Pet / Treat / Super Particles */}
      {reaction && (
        <span
          key={`particles-${reaction}-${reactionNonce}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-visible"
        >
          {reaction === "treat" ? (
            <>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="lexi-particle-1 absolute -top-1 left-0.5 h-3 w-3 text-[#FFD18C]"
              >
                <path
                  d="M8 1.5L9.7 5.8L14 7.5L9.7 9.2L8 13.5L6.3 9.2L2 7.5L6.3 5.8Z"
                  fill="currentColor"
                />
              </svg>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="lexi-particle-2 absolute -top-2 right-0.5 h-3.5 w-3.5 text-[#FF9F0A]"
              >
                <path
                  d="M4.2 5.2C2.9 5.2 2 6.1 2 7.2C2 8 2.5 8.7 3.2 9C2.5 9.3 2 10 2 10.8C2 11.9 2.9 12.8 4.2 12.8C5.2 12.8 6 12.2 6.3 11.3H9.7C10 12.2 10.8 12.8 11.8 12.8C13.1 12.8 14 11.9 14 10.8C14 10 13.5 9.3 12.8 9C13.5 8.7 14 8 14 7.2C14 6.1 13.1 5.2 11.8 5.2C10.8 5.2 10 5.8 9.7 6.7H6.3C6 5.8 5.2 5.2 4.2 5.2Z"
                  fill="currentColor"
                />
              </svg>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="lexi-particle-3 absolute top-2 -right-1 h-2.5 w-2.5 text-[#7CF099]"
              >
                <path
                  d="M8 1.5L9.7 5.8L14 7.5L9.7 9.2L8 13.5L6.3 9.2L2 7.5L6.3 5.8Z"
                  fill="currentColor"
                />
              </svg>
            </>
          ) : reaction === "super" ? (
            <>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="lexi-particle-1 absolute -top-1.5 left-0 h-3.5 w-3.5 text-[#FF5E84]"
              >
                <path
                  d="M8 13.8C8 13.8 2 9.9 2 5.6C2 3.7 3.5 2.2 5.3 2.2C6.5 2.2 7.5 2.8 8 3.8C8.5 2.8 9.5 2.2 10.7 2.2C12.5 2.2 14 3.7 14 5.6C14 9.9 8 13.8 8 13.8Z"
                  fill="currentColor"
                />
              </svg>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="lexi-particle-2 absolute -top-2.5 left-1/2 -translate-x-1/2 h-3.5 w-3.5 text-[#FFD18C]"
              >
                <path
                  d="M8 1.5L9.7 5.8L14 7.5L9.7 9.2L8 13.5L6.3 9.2L2 7.5L6.3 5.8Z"
                  fill="currentColor"
                />
              </svg>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="lexi-particle-3 absolute -top-1 right-0 h-3 w-3 text-[#7CF099]"
              >
                <path
                  d="M8 13.8C8 13.8 2 9.9 2 5.6C2 3.7 3.5 2.2 5.3 2.2C6.5 2.2 7.5 2.8 8 3.8C8.5 2.8 9.5 2.2 10.7 2.2C12.5 2.2 14 3.7 14 5.6C14 9.9 8 13.8 8 13.8Z"
                  fill="currentColor"
                />
              </svg>
            </>
          ) : (
            <>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="lexi-particle-1 absolute -top-1 left-1 h-3 w-3 text-[#FF6B8B]"
              >
                <path
                  d="M8 13.8C8 13.8 2 9.9 2 5.6C2 3.7 3.5 2.2 5.3 2.2C6.5 2.2 7.5 2.8 8 3.8C8.5 2.8 9.5 2.2 10.7 2.2C12.5 2.2 14 3.7 14 5.6C14 9.9 8 13.8 8 13.8Z"
                  fill="currentColor"
                />
              </svg>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="lexi-particle-2 absolute -top-2 right-1 h-2.5 w-2.5 text-[#FFD18C]"
              >
                <path
                  d="M8 1.5L9.7 5.8L14 7.5L9.7 9.2L8 13.5L6.3 9.2L2 7.5L6.3 5.8Z"
                  fill="currentColor"
                />
              </svg>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="lexi-particle-3 absolute top-2 -right-0.5 h-2.5 w-2.5 text-[#FF8DA1]"
              >
                <path
                  d="M8 13.8C8 13.8 2 9.9 2 5.6C2 3.7 3.5 2.2 5.3 2.2C6.5 2.2 7.5 2.8 8 3.8C8.5 2.8 9.5 2.2 10.7 2.2C12.5 2.2 14 3.7 14 5.6C14 9.9 8 13.8 8 13.8Z"
                  fill="currentColor"
                />
              </svg>
            </>
          )}
        </span>
      )}

      {/* Upgraded Lexi Mascot Badge */}
      <span
        key={reactionNonce}
        className={cn(
          "relative z-10 flex h-full w-full items-center justify-center transform-gpu",
          reactionAnimClass
        )}
      >
        <Image
          src="/lexi-badge.png"
          alt=""
          aria-hidden="true"
          width={384}
          height={415}
          className={cn(
            "h-[86%] w-[86%] object-contain select-none pointer-events-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.48)] transform-gpu transition-transform duration-300 ease-out group-hover:scale-[1.04]",
            rootAnimClass
          )}
        />

        {/* Mood Particle Accents (GPU transform + opacity only) */}
        {animated && mood === "sleepy" && (
          <svg
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <g className="lexi-sleep-z-1 transform-gpu">
              <path
                d="M72 28 H76.5 L72 32.5 H76.5"
                stroke="#70BCFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <g className="lexi-sleep-z-2 transform-gpu">
              <path
                d="M79 19 H84.5 L79 24.5 H84.5"
                stroke="#70BCFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <g className="lexi-sleep-z-3 transform-gpu">
              <path
                d="M84 11 H90.5 L84 17.5 H90.5"
                stroke="#9CD0FF"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        )}

        {animated && (mood === "happy" || holdHappyGlow) && (
          <svg
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d="M15 16 L16.3 19.2 L19.5 20.5 L16.3 21.8 L15 25 L13.7 21.8 L10.5 20.5 L13.7 19.2 Z"
              fill="#7CF099"
              className="lexi-sparkle-1 transform-gpu"
              style={{ transformOrigin: "15px 20.5px" }}
            />
            <path
              d="M85 13 L86.4 16.6 L90 18 L86.4 19.4 L85 23 L83.6 19.4 L80 18 L83.6 16.6 Z"
              fill="#30D158"
              className="lexi-sparkle-2 transform-gpu"
              style={{ transformOrigin: "85px 18px" }}
            />
            <path
              d="M87 58 L87.9 60.1 L90 61 L87.9 61.9 L87 64 L86.1 61.9 L84 61 L86.1 60.1 Z"
              fill="#FFD18C"
              className="lexi-sparkle-3 transform-gpu"
              style={{ transformOrigin: "87px 61px" }}
            />
          </svg>
        )}
      </span>
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        onClick={handleButtonClick}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={label ?? `Lexi the Rottweiler (${mood})`}
        className={containerClassName}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <div
      role="img"
      aria-label={label ?? `Lexi the Rottweiler (${mood})`}
      className={containerClassName}
    >
      {innerContent}
    </div>
  );
}
