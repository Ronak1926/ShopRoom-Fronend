"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import ChatSkeleton from "./ChatSkeleton";
import type { ChatMessage, TypingUser } from "@/hooks/useRoomChat";

interface MessageFeedProps {
  messages: ChatMessage[];
  typingUsers: TypingUser[];
  loading: boolean;
  isOwnMessage: (message: ChatMessage) => boolean;
  currentViewerId: string | null;
  seenIneligibleIds: Set<string>;
  onReply: (message: ChatMessage) => void;
  onEdit: (messageId: string, text: string) => void;
  onDelete: (messageId: string, scope: "everyone" | "me") => void;
  onReact: (messageId: string, emoji: string) => void;
  emptyHint?: string;
}

const HIGHLIGHT_DURATION_MS = 1500;
/** Messages from one sender this close together read as a single block. */
const GROUP_WINDOW_MS = 5 * 60 * 1000;

function dayLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const sameDay = (a: Date, b: Date) =>
    a.toDateString() === b.toDateString();

  if (sameDay(date, today)) return "Today";
  if (sameDay(date, yesterday)) return "Yesterday";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

/** True when `message` should open a new block: first message, a different sender, a new day, or a pause. */
function startsGroup(prev: ChatMessage | undefined, message: ChatMessage): boolean {
  if (!prev) return true;
  if (prev.senderType !== message.senderType || prev.sender.id !== message.sender.id) return true;
  if (dayLabel(prev.createdAt) !== dayLabel(message.createdAt)) return true;
  return new Date(message.createdAt).getTime() - new Date(prev.createdAt).getTime() > GROUP_WINDOW_MS;
}

export default function MessageFeed({
  messages,
  typingUsers,
  loading,
  isOwnMessage,
  currentViewerId,
  seenIneligibleIds,
  onReply,
  onEdit,
  onDelete,
  onReact,
  emptyHint = "No messages yet — say hello!",
}: MessageFeedProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const highlightTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  // Scrolls the feed itself: scrollIntoView would also nudge the page's overflow-hidden
  // ancestors, which on a phone shifts the header out of view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, typingUsers.length, loading]);

  useEffect(() => {
    return () => {
      if (highlightTimeout.current) clearTimeout(highlightTimeout.current);
    };
  }, []);

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) messageRefs.current.set(id, el);
    else messageRefs.current.delete(id);
  }, []);

  // The WhatsApp "jump to and flash the original" behavior — only works for
  // messages already loaded client-side (there's no load-more/pagination UI
  // yet, so this covers the common case of replying within recent history).
  const handleReplyPreviewClick = useCallback((messageId: string) => {
    const el = messageRefs.current.get(messageId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedId(messageId);
    if (highlightTimeout.current) clearTimeout(highlightTimeout.current);
    highlightTimeout.current = setTimeout(
      () => setHighlightedId((cur) => (cur === messageId ? null : cur)),
      HIGHLIGHT_DURATION_MS,
    );
  }, []);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-(--color-bg-page)">
      <div className="mx-auto flex min-h-full w-full max-w-(--width-content-max) flex-col px-3 py-4 sm:px-5">
        {loading && <ChatSkeleton />}

        {!loading && messages.length === 0 && (
          <div className="flex flex-1 items-center justify-center text-center text-sm text-(--color-text-hint)">
            {emptyHint}
          </div>
        )}

        {!loading &&
          messages.map((message, i) => {
            const prev = messages[i - 1];
            const showSeparator = !prev || dayLabel(prev.createdAt) !== dayLabel(message.createdAt);
            const opensGroup = startsGroup(prev, message);
            return (
              <div key={message.id} className={`flex flex-col ${i === 0 ? "" : opensGroup ? "mt-3.5" : "mt-1"}`}>
                {showSeparator && (
                  <div className={`flex items-center gap-3 ${i === 0 ? "mb-3" : "my-3"}`}>
                    <div className="h-px flex-1 bg-(--color-border-default)" />
                    <span className="rounded-full bg-(--color-bg-surface) px-3 py-0.5 text-xs font-medium whitespace-nowrap text-(--color-text-secondary) shadow-(--shadow-xs)">
                      {dayLabel(message.createdAt)}
                    </span>
                    <div className="h-px flex-1 bg-(--color-border-default)" />
                  </div>
                )}
                <MessageBubble
                  message={message}
                  isOwnMessage={isOwnMessage(message)}
                  startsGroup={opensGroup}
                  currentViewerId={currentViewerId}
                  seenIneligible={seenIneligibleIds.has(message.id)}
                  highlighted={highlightedId === message.id}
                  onReply={onReply}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onReact={onReact}
                  onReplyPreviewClick={handleReplyPreviewClick}
                  registerRef={registerRef}
                />
              </div>
            );
          })}

        <div className="mt-2 empty:hidden">
          <TypingIndicator typingUsers={typingUsers} />
        </div>
      </div>
    </div>
  );
}
