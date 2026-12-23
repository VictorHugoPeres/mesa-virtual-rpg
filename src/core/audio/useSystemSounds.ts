"use client";

import { useState, useEffect, useCallback } from "react";
import {
  playDiceRollSound,
  playCriticalSound,
  playFumbleSound,
  playTurnChangeSound,
} from "./soundSynthesizer";

const STORAGE_KEY = "d20_system_sounds_enabled";
const EVENT_NAME = "d20-system-sounds-change";

export function useSystemSounds() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "false") setEnabled(false);
    } catch {
      // Ignora indisponibilidade de storage
    }

    const onSync = (e: Event) => {
      const val = (e as CustomEvent<boolean>).detail;
      if (typeof val === "boolean") setEnabled(val);
    };
    window.addEventListener(EVENT_NAME, onSync);
    return () => window.removeEventListener(EVENT_NAME, onSync);
  }, []);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {}
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
      return next;
    });
  }, []);

  const playDiceRoll = useCallback(() => {
    if (enabled) playDiceRollSound();
  }, [enabled]);

  const playCritical = useCallback(() => {
    if (enabled) playCriticalSound();
  }, [enabled]);

  const playFumble = useCallback(() => {
    if (enabled) playFumbleSound();
  }, [enabled]);

  const playTurnChange = useCallback(() => {
    if (enabled) playTurnChangeSound();
  }, [enabled]);

  return {
    enabled,
    toggle,
    playDiceRoll,
    playCritical,
    playFumble,
    playTurnChange,
  };
}
