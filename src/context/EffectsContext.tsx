import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface EffectsSettings {
  /** 鼠标光晕 + 点击粒子 */
  cursor: boolean;
  /** 飘雪 */
  snow: boolean;
  /** 猫咪桌宠 */
  pet: boolean;
}

export type EffectKey = keyof EffectsSettings;

interface EffectsContextValue {
  settings: EffectsSettings;
  setEffect: (key: EffectKey, value: boolean) => void;
  toggleEffect: (key: EffectKey) => void;
  terminalOpen: boolean;
  setTerminalOpen: (open: boolean) => void;
}

const STORAGE_KEY = 'blog-effects';

/** 12 月 ~ 次年 2 月默认开启飘雪 */
export function isWinterSeason(date = new Date()): boolean {
  const month = date.getMonth();
  return month === 11 || month <= 1;
}

function loadSettings(): EffectsSettings {
  const defaults: EffectsSettings = { cursor: true, snow: isWinterSeason(), pet: true };
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<Record<EffectKey, unknown>>;
    const result = { ...defaults };
    (Object.keys(defaults) as EffectKey[]).forEach((key) => {
      if (typeof parsed[key] === 'boolean') result[key] = parsed[key] as boolean;
    });
    return result;
  } catch {
    return defaults;
  }
}

const EffectsContext = createContext<EffectsContextValue | null>(null);

export function EffectsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<EffectsSettings>(loadSettings);
  const [terminalOpen, setTerminalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  const setEffect = useCallback((key: EffectKey, value: boolean) => {
    setSettings((prev) => (prev[key] === value ? prev : { ...prev, [key]: value }));
  }, []);

  const toggleEffect = useCallback((key: EffectKey) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return (
    <EffectsContext.Provider
      value={{ settings, setEffect, toggleEffect, terminalOpen, setTerminalOpen }}
    >
      {children}
    </EffectsContext.Provider>
  );
}

export function useEffects() {
  const ctx = useContext(EffectsContext);
  if (!ctx) throw new Error('useEffects must be used inside EffectsProvider');
  return ctx;
}
