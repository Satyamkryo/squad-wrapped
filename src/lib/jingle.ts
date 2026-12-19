"use client";

// One shared story jingle element, so the music carries on from the story into the share card.
const VOLUME = 0.2;
let audio: HTMLAudioElement | null = null;
let enabled = true;

function element() {
  if (typeof window === "undefined") return null;
  if (!audio) {
    audio = new Audio("/audio/jingle.mp3");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = VOLUME;
  }
  return audio;
}

export function jingleEnabled() {
  return enabled;
}

export function jinglePaused() {
  const el = element();
  return !el || el.paused;
}

let releaseTimer: ReturnType<typeof setTimeout> | null = null;

function cancelRelease() {
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = null;
}

export function playJingle() {
  cancelRelease();
  const el = element();
  if (!el || !enabled) return;
  el.volume = VOLUME;
  if (el.paused) el.play().catch(() => {});
}

export function pauseJingle() {
  cancelRelease();
  element()?.pause();
}

/**
 * For unmounts: pause soon unless the next screen (story <-> card) picks the music up
 * straight away, so moving between them never makes a gap in the loop.
 */
export function releaseJingle() {
  cancelRelease();
  releaseTimer = setTimeout(() => {
    releaseTimer = null;
    element()?.pause();
  }, 150);
}

export function setJingleEnabled(on: boolean) {
  enabled = on;
  if (on) playJingle();
  else pauseJingle();
}
