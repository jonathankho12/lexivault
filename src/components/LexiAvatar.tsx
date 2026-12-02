"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LexiMood } from "@/lib/lexi";
import { cn } from "@/lib/utils";

export type LexiAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type LexiReactionType = "pet" | "treat" | "super" | "bark";
export type LexiAvatarVariant = "badge" | "cutout";

export interface LexiAvatarProps {
  mood?: LexiMood;
  size?: LexiAvatarSize;
  variant?: LexiAvatarVariant;
  animated?: boolean;
  className?: string;
  label?: string;
  interactive?: boolean;
  onInteract?: () => void;
  onHoldPet?: () => void;
  reaction?: LexiReactionType | null;
  reactionNonce?: number;
  barkText?: string;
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

const FUR_EYE_COLOR = "#2A323B";
const MUZZLE_TAN_COLOR = "#C56E2E";
const INK_COLOR = "#18141A";

/**
 * Rottweiler guardian avatar ("Lexi") powered by the official Lexi Senior badge
 * inside a crisp 200x200 SVG with calibrated color-matched facial expression
 * overlays, zero-blur hold-to-pet, tap-to-bark, and GPU-composited micro-animations.
 */
export function LexiAvatar({
  mood = "alert",
  size = "md",
  variant = "badge",
  animated = true,
  className,
  label,
  interactive = false,
  onInteract,
  onHoldPet,
  reaction = null,
  reactionNonce = 0,
  barkText = "Woof!",
  bondLevel,
  streakGuard = false,
}: LexiAvatarProps) {
  const [isPointerHolding, setIsPointerHolding] = useState(false);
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

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!interactive) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    clearHoldTimer();
    if (holdReleaseTimerRef.current !== null) {
      window.clearTimeout(holdReleaseTimerRef.current);
      holdReleaseTimerRef.current = null;
    }
    holdTriggeredRef.current = false;
    setIsPointerHolding(true);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      holdTriggeredRef.current = true;
      setHoldHappyGlow(true);
      onHoldPet?.();
    }, 520);
  };

  const handlePointerEnd = () => {
    if (!interactive) return;
    clearHoldTimer();
    setIsPointerHolding(false);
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

  const isHoldingActive = isPointerHolding || holdHappyGlow;

  // Resolve active facial expression priority:
  // 1) Active bark reaction
  // 2) Active treat / super reaction (excited joyful face + tongue blep)
  // 3) Active hold-to-pet or pet reaction (happy squinting eyes)
  // 4) Ambient mood (happy / sleepy / restless / alert)
  const expression: "bark" | "treat" | "pet" | "happy" | "sleepy" | "restless" | "alert" =
    reaction === "bark"
      ? "bark"
      : reaction === "treat" || reaction === "super"
        ? "treat"
        : isHoldingActive || reaction === "pet"
          ? "pet"
          : mood;

  const basePalette = MOOD_BACKDROP[mood];
  const palette = isHoldingActive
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
    ? isHoldingActive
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
    reaction === "bark"
      ? "lexi-react-bark"
      : reaction === "super"
        ? "lexi-react-super"
        : reaction === "treat"
          ? "lexi-react-treat"
          : reaction === "pet"
            ? "lexi-react-pet"
            : "";

  const isCutout = variant === "cutout";
  const imageHref = isCutout ? "/lexi-mascot-cutout.png" : "/lexi-badge.png";

  const containerClassName = cn(
    "group relative inline-flex shrink-0 items-center justify-center select-none [-webkit-touch-callout:none] [-webkit-user-select:none] overflow-visible transition-[border-color,background-color,box-shadow] duration-200",
    isCutout
      ? "rounded-full border-0 bg-transparent"
      : cn("rounded-2xl border", palette.ring),
    SIZE_CLASSES[size],
    interactive &&
      "touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] focus-visible:ring-offset-1 focus-visible:ring-offset-transparent",
    className
  );

  const innerContent = (
    <>
      {/* Soft radial aura behind Lexi */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute",
          isCutout
            ? "-inset-1.5 rounded-full overflow-visible"
            : "inset-0 overflow-hidden rounded-2xl"
        )}
      >
        <span
          className={cn(
            "pointer-events-none absolute rounded-full",
            isCutout ? "inset-0" : "inset-1",
            animated && (mood === "happy" || isHoldingActive) && "lexi-happy-aura"
          )}
          style={{
            background: `radial-gradient(circle, ${palette.glow} 0%, transparent 70%)`,
          }}
        />
      </span>

      {/* Localized Bark Speech Pill (Woof! / Guk! / Гав!) */}
      {reaction === "bark" && barkText && (
        <span
          key={`bark-pill-${reactionNonce}`}
          aria-hidden="true"
          className="lexi-bark-pill pointer-events-none absolute -top-3.5 -right-2 z-30 whitespace-nowrap rounded-full border border-[#FFD18C]/55 bg-[#18181F]/95 px-2 py-0.5 text-[10px] font-extrabold tracking-tight text-[#FFD18C] shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
        >
          {barkText}
        </span>
      )}

      {/* Continuous Rising Hearts While Holding to Pet */}
      {animated && isHoldingActive && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-visible"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="lexi-hold-heart-1 absolute -top-1 left-0.5 h-3 w-3 text-[#FF5E84]"
          >
            <path
              d="M8 13.8C8 13.8 2 9.9 2 5.6C2 3.7 3.5 2.2 5.3 2.2C6.5 2.2 7.5 2.8 8 3.8C8.5 2.8 9.5 2.2 10.7 2.2C12.5 2.2 14 3.7 14 5.6C14 9.9 8 13.8 8 13.8Z"
              fill="currentColor"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="lexi-hold-heart-2 absolute -top-2 right-0.5 h-3 w-3 text-[#FF8DA1]"
          >
            <path
              d="M8 13.8C8 13.8 2 9.9 2 5.6C2 3.7 3.5 2.2 5.3 2.2C6.5 2.2 7.5 2.8 8 3.8C8.5 2.8 9.5 2.2 10.7 2.2C12.5 2.2 14 3.7 14 5.6C14 9.9 8 13.8 8 13.8Z"
              fill="currentColor"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="lexi-hold-heart-3 absolute top-1.5 -right-1.5 h-2.5 w-2.5 text-[#FFD18C]"
          >
            <path
              d="M8 13.8C8 13.8 2 9.9 2 5.6C2 3.7 3.5 2.2 5.3 2.2C6.5 2.2 7.5 2.8 8 3.8C8.5 2.8 9.5 2.2 10.7 2.2C12.5 2.2 14 3.7 14 5.6C14 9.9 8 13.8 8 13.8Z"
              fill="currentColor"
            />
          </svg>
        </span>
      )}

      {/* Floating Pet / Treat / Super Particles */}
      {reaction && reaction !== "bark" && (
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

      {/* Crisp Lexi Senior SVG + Calibrated Facial Expression Overlays */}
      <span
        key={reactionNonce}
        draggable={false}
        className={cn(
          "relative z-10 flex h-full w-full items-center justify-center select-none pointer-events-none [-webkit-touch-callout:none]",
          reactionAnimClass
        )}
      >
        <svg
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
          className={cn(
            isCutout ? "h-full w-full" : "h-[88%] w-[88%]",
            "select-none pointer-events-none [-webkit-touch-callout:none] drop-shadow-[0_4px_10px_rgba(0,0,0,0.42)]",
            rootAnimClass
          )}
        >
          {/* Exact Official Lexi Senior Base Artwork */}
          <image
            href={imageHref}
            x="0"
            y="0"
            width="200"
            height="200"
            preserveAspectRatio="xMidYMid meet"
            style={{ pointerEvents: "none", userSelect: "none" }}
          />

          {/* 1. NEUTRAL / ALERT: Periodic Natural Blink Every ~4.2s */}
          {expression === "alert" && animated && (
            <g className="lexi-overlay-blink">
              <ellipse cx="71.8" cy="76.4" rx="11.2" ry="11.2" fill={FUR_EYE_COLOR} />
              <ellipse cx="128.0" cy="76.4" rx="11.2" ry="11.2" fill={FUR_EYE_COLOR} />
              <path
                d="M62.6 77.2 Q71.8 81.4 81.0 77.2"
                stroke={INK_COLOR}
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M118.8 77.2 Q128.0 81.4 137.2 77.2"
                stroke={INK_COLOR}
                strokeWidth="3.4"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 2. RESTLESS: Glancing Pupils + Subtle Concerned Brow Angle */}
          {expression === "restless" && (
            <g>
              {/* Clean dark eye base so glints can glance smoothly */}
              <circle cx="71.8" cy="76.4" r="9.4" fill="#1A1419" />
              <circle cx="128.0" cy="76.4" r="9.4" fill="#1A1419" />

              {/* Animated glancing eye highlights */}
              <g className={animated ? "lexi-restless-glance" : undefined}>
                <circle cx="73.8" cy="74.2" r="3.1" fill="#FFFFFF" />
                <circle cx="68.2" cy="80.2" r="1.4" fill="#FFFFFF" opacity="0.9" />
                <circle cx="126.0" cy="74.2" r="3.1" fill="#FFFFFF" />
                <circle cx="131.6" cy="80.2" r="1.4" fill="#FFFFFF" opacity="0.9" />
              </g>

              {/* Subtle tilted / concerned fur brow caps over upper-inner eye */}
              <path d="M59.5 64.5 L84.5 68.5 L84.5 73.5 L59.5 69.2 Z" fill={FUR_EYE_COLOR} />
              <path d="M140.5 64.5 L115.5 68.5 L115.5 73.5 L140.5 69.2 Z" fill={FUR_EYE_COLOR} />
              <path
                d="M62.5 68.2 Q72.5 69.6 82.2 72.2"
                stroke={INK_COLOR}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M137.5 68.2 Q127.5 69.6 117.8 72.2"
                stroke={INK_COLOR}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 3. SLEEPY: Fur-Matched Closed Eyelids with Calm Curved Sleeping Eyes */}
          {expression === "sleepy" && (
            <g>
              <ellipse cx="71.8" cy="76.4" rx="11.4" ry="11.4" fill={FUR_EYE_COLOR} />
              <ellipse cx="128.0" cy="76.4" rx="11.4" ry="11.4" fill={FUR_EYE_COLOR} />
              <path
                d="M62.2 76.2 Q71.8 83.6 81.4 76.2"
                stroke={INK_COLOR}
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d="M118.4 76.2 Q128.0 83.6 137.6 76.2"
                stroke={INK_COLOR}
                strokeWidth="3.6"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 4. HOLD TO PET / PET REACTION: Happy Squinting Eyes + Warm Cheek Blush */}
          {expression === "pet" && (
            <g>
              <ellipse cx="71.8" cy="76.4" rx="11.4" ry="11.4" fill={FUR_EYE_COLOR} />
              <ellipse cx="128.0" cy="76.4" rx="11.4" ry="11.4" fill={FUR_EYE_COLOR} />
              <path
                d="M62.4 79.4 Q71.8 69.8 81.2 79.4"
                stroke={INK_COLOR}
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M118.6 79.4 Q128.0 69.8 137.4 79.4"
                stroke={INK_COLOR}
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              {/* Soft warm cheek blush */}
              <ellipse cx="57" cy="101" rx="6.5" ry="3.8" fill="#FF7B9C" opacity="0.34" />
              <ellipse cx="143" cy="101" rx="6.5" ry="3.8" fill="#FF7B9C" opacity="0.34" />
            </g>
          )}

          {/* 5. HAPPY / EXCITED / TREAT: Joyful Curved Eyes + Open Smile & Pink Tongue Blep */}
          {(expression === "happy" || expression === "treat") && (
            <g>
              <ellipse cx="71.8" cy="76.4" rx="11.4" ry="11.4" fill={FUR_EYE_COLOR} />
              <ellipse cx="128.0" cy="76.4" rx="11.4" ry="11.4" fill={FUR_EYE_COLOR} />
              <path
                d="M62.2 79.6 Q71.8 69.2 81.4 79.6"
                stroke={INK_COLOR}
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M118.4 79.6 Q128.0 69.2 137.6 79.6"
                stroke={INK_COLOR}
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              {/* Subtle muzzle tan blend under philtrum + open happy smile */}
              <ellipse cx="100" cy="127" rx="18" ry="7.5" fill={MUZZLE_TAN_COLOR} />
              <path
                d="M84 121.5 Q100 124.8 116 121.5 Q113 135 100 135.8 Q87 135 84 121.5 Z"
                fill="#3B1622"
                stroke={INK_COLOR}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Cute pink tongue blep */}
              <path
                d="M92.5 127.6 Q100 125.6 107.5 127.6 Q107 138.8 100 139.8 Q93 138.8 92.5 127.6 Z"
                fill="#FF7B9C"
                stroke={INK_COLOR}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d="M100 128.8 V135.8"
                stroke="#D95377"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 6. BARK (GONGGONG) / FETCH REACTION: Open Bark Mouth + Sound Arcs */}
          {expression === "bark" && (
            <g>
              {/* Muzzle tan blend + energetic open bark mouth */}
              <ellipse cx="100" cy="126.5" rx="20" ry="9" fill={MUZZLE_TAN_COLOR} />
              <path
                d="M84.5 119.5 Q100 116.2 115.5 119.5 Q114.2 136.5 100 138.2 Q85.8 136.5 84.5 119.5 Z"
                fill="#3B1622"
                stroke={INK_COLOR}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M93.5 130.2 Q100 127.8 106.5 130.2 Q105.2 136.2 100 136.8 Q94.8 136.2 93.5 130.2 Z"
                fill="#FF7B9C"
              />
              {/* Playful mini bark sound arcs */}
              <path
                d="M153 108 Q161 116 154 126"
                stroke="#FFD18C"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M163 103 Q173 116 164 131"
                stroke="#FF9F0A"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          )}
        </svg>

        {/* Mood Particle Accents (GPU transform + opacity only) */}
        {animated && expression === "sleepy" && (
          <svg
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <g className="lexi-sleep-z-1">
              <path
                d="M72 28 H76.5 L72 32.5 H76.5"
                stroke="#70BCFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <g className="lexi-sleep-z-2">
              <path
                d="M79 19 H84.5 L79 24.5 H84.5"
                stroke="#70BCFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <g className="lexi-sleep-z-3">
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

        {animated && (expression === "happy" || expression === "treat" || isHoldingActive) && (
          <svg
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d="M15 16 L16.3 19.2 L19.5 20.5 L16.3 21.8 L15 25 L13.7 21.8 L10.5 20.5 L13.7 19.2 Z"
              fill="#7CF099"
              className="lexi-sparkle-1"
              style={{ transformOrigin: "15px 20.5px" }}
            />
            <path
              d="M85 13 L86.4 16.6 L90 18 L86.4 19.4 L85 23 L83.6 19.4 L80 18 L83.6 16.6 Z"
              fill="#30D158"
              className="lexi-sparkle-2"
              style={{ transformOrigin: "85px 18px" }}
            />
            <path
              d="M87 58 L87.9 60.1 L90 61 L87.9 61.9 L87 64 L86.1 61.9 L84 61 L86.1 60.1 Z"
              fill="#FFD18C"
              className="lexi-sparkle-3"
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
        onDragStart={(e) => e.preventDefault()}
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
