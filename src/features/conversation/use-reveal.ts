import { useEffect, useState } from "react";
import type { Message } from "@/domain/types";

export const TYPING_MS = 900;

/**
 * Services write a buyer reply and the assistant's answer together. This holds
 * the answer back briefly so the exchange reads like a conversation.
 */
export function useReveal(key: string, messages: Message[], fresh = false) {
  // A thread that has only just started plays from its first message.
  const initial = (k: string) => ({ key: k, count: fresh ? 1 : messages.length });
  const [state, setState] = useState(() => initial(key));
  // Switching conversations, or a reset, shows the history at once.
  if (state.key !== key || state.count > messages.length) {
    setState(state.key !== key ? initial(key) : { key, count: messages.length });
  }
  const count = state.key === key ? Math.min(state.count, messages.length) : messages.length;
  const next = messages[count];

  useEffect(() => {
    if (!next) return;
    const delay = next.from === "lead" ? 150 : TYPING_MS;
    const timer = window.setTimeout(() => setState({ key, count: count + 1 }), delay);
    return () => window.clearTimeout(timer);
  }, [key, count, next]);

  return {
    visible: messages.slice(0, count),
    typing: Boolean(next && next.from !== "lead"),
    busy: Boolean(next),
  };
}
