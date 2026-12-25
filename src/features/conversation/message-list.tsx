"use client";

import { useEffect, useRef } from "react";
import type { Message } from "@/domain/types";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";

export function MessageList({
  messages,
  leadName,
  assistantName,
  typing,
  className,
}: {
  messages: Message[];
  leadName: string;
  assistantName: string;
  typing?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing]);

  const sender = { lead: leadName, assistant: `${assistantName}, AI assistant`, agent: "Agent" };
  return (
    <div
      ref={box}
      role="log"
      aria-label={`Conversation with ${leadName}`}
      tabIndex={0}
      className={cn("space-y-3 overflow-y-auto p-4", className)}
    >
      {messages.map((m) => (
        <div
          key={m.id}
          className={cn("animate-enter flex flex-col", m.from !== "lead" && "items-end")}
        >
          <p
            className={cn(
              "rounded-panel max-w-[85%] px-3 py-2",
              m.from === "lead"
                ? "bg-sunken"
                : m.from === "assistant"
                  ? "bg-ink text-white"
                  : "bg-brand text-white",
            )}
          >
            {m.body}
          </p>
          <span className="text-muted mt-1 text-xs">
            {sender[m.from]}, {formatDateTime(m.at)}
          </span>
        </div>
      ))}
      {typing && (
        <div role="status" className="animate-enter flex justify-end">
          <span className="rounded-panel bg-sunken flex items-center gap-1 px-3 py-2">
            <span className="text-muted mr-1 text-xs font-semibold">
              {assistantName} is typing (simulated)
            </span>
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                aria-hidden
                style={{ animationDelay: `${delay}ms` }}
                className="bg-muted size-1.5 animate-pulse rounded-full"
              />
            ))}
          </span>
        </div>
      )}
    </div>
  );
}
