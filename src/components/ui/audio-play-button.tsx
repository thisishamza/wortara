"use client";

// ============================================================================
// Wortara — compact pronunciation control
// ----------------------------------------------------------------------------
// A single speaker button (or a small "Listen" pill) for a one-second German
// word clip. Replaces the native <audio controls> bar inside study cards,
// which is sized for podcasts and eats a whole row of the card.
//
// Plays the verified recording when one exists; otherwise falls back to the
// device's German voice, and does the same if the recording fails to load.
// ============================================================================

import { useCallback, useEffect, useRef, useState } from "react";

interface AudioPlayButtonProps {
  /** Verified native recording. */
  src?: string | null;
  /** German text to speak when there is no recording (or it fails). */
  fallbackText?: string;
  label?: string;
  variant?: "icon" | "pill";
  /** Icon glyph for the icon variant; speaker is the default in study cards. */
  icon?: "speaker" | "play";
}

export function AudioPlayButton({
  src,
  fallbackText,
  label = "Play pronunciation",
  variant = "icon",
  icon = "speaker",
}: AudioPlayButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string | null>(null);
  const [playing, setPlaying] = useState(false);

  // Drop the cached clip when the word changes, and stop any speech or audio
  // when the card unmounts so nothing keeps playing into the next card.
  useEffect(() => {
    setPlaying(false);
    audioRef.current?.pause();
    audioRef.current = null;
    loadedSrcRef.current = null;

    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
      loadedSrcRef.current = null;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [src, fallbackText]);

  const speakFallback = useCallback(() => {
    if (!fallbackText) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(fallbackText);
    utterance.lang = "de-DE";
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.speak(utterance);
  }, [fallbackText]);

  const handlePlay = useCallback(() => {
    if (!src) {
      speakFallback();
      return;
    }

    if (!audioRef.current || loadedSrcRef.current !== src) {
      const audio = new Audio(src);
      audio.preload = "auto";
      audio.onended = () => setPlaying(false);
      audio.onerror = () => {
        setPlaying(false);
        speakFallback();
      };
      audioRef.current = audio;
      loadedSrcRef.current = src;
    }

    const audio = audioRef.current;
    audio.currentTime = 0;
    setPlaying(true);
    void audio.play().catch(() => {
      setPlaying(false);
      speakFallback();
    });
  }, [src, speakFallback]);

  if (!src && !fallbackText) return null;

  return (
    <button
      type="button"
      className={variant === "pill" ? "audio-pill-btn" : "audio-icon-btn"}
      onClick={handlePlay}
      aria-label={label}
      title={label}
      data-playing={playing ? "true" : "false"}
    >
      {icon === "play" ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M8 5v14l11-7z" />
        </svg>
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      )}
      {variant === "pill" ? <span>{playing ? "Playing…" : "Listen"}</span> : null}
    </button>
  );
}
