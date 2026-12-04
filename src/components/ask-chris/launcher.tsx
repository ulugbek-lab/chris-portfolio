'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

export type AssistantTopic = 'about' | 'projects' | 'experience';
type Launcher = {
  open: boolean;
  topic: AssistantTopic | null;
  openAssistant: (topic?: AssistantTopic) => void;
  dismissAssistant: () => void;
};
const LauncherContext = createContext<Launcher | null>(null);

/** Shares presentation state only. The existing assistant owns the sole voice session. */
export function AssistantLauncherProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<AssistantTopic | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const openAssistant = useCallback((nextTopic?: AssistantTopic) => {
    if (document.activeElement instanceof HTMLElement) opener.current = document.activeElement;
    setTopic(nextTopic ?? null);
    setOpen(true);
  }, []);
  const dismissAssistant = useCallback(() => {
    setOpen(false);
    setTopic(null);
    if (opener.current?.isConnected) opener.current.focus();
  }, []);
  const value = useMemo(() => ({ open, topic, openAssistant, dismissAssistant }), [open, topic, openAssistant, dismissAssistant]);
  return <LauncherContext.Provider value={value}>{children}</LauncherContext.Provider>;
}

export function useAssistantLauncher() {
  const value = useContext(LauncherContext);
  if (!value) throw new Error('AssistantLauncherProvider is required');
  return value;
}
