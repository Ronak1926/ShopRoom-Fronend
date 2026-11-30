"use client";

import { useRef, useState, type ReactNode, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import EmojiEmotionsOutlinedIcon from "@mui/icons-material/EmojiEmotionsOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import ReplyPreview from "./ReplyPreview";
import type { ChatMessage } from "@/hooks/useRoomChat";

// The emoji picker is large and only needed once someone opens it.
const ReactionPicker = dynamic(() => import("./ReactionPicker"), { ssr: false });

interface ComposerProps {
  onSend: (text: string, replyToId?: string) => void;
  onTyping: () => void;
  placeholder?: string;
  extraAction?: ReactNode;
  replyingTo?: ChatMessage | null;
  onCancelReply?: () => void;
}

export default function Composer({
  onSend,
  onTyping,
  placeholder = "Type a message...",
  extraAction,
  replyingTo,
  onCancelReply,
}: ComposerProps) {
  const [text, setText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  /** Puts the emoji where the cursor is (or at the end), then returns focus to the input. */
  function insertEmoji(emoji: string) {
    const input = inputRef.current;
    const start = input?.selectionStart ?? text.length;
    const end = input?.selectionEnd ?? text.length;
    const next = text.slice(0, start) + emoji + text.slice(end);
    setText(next);
    onTyping();
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  }

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed, replyingTo?.id);
    setText("");
    onCancelReply?.();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="shrink-0 border-t border-(--color-border-default) bg-(--color-bg-surface) px-3 py-2.5 sm:px-5 sm:py-3">
      <div className="mx-auto w-full max-w-(--width-content-max)">
        {replyingTo && (
          <div className="mb-2">
            <ReplyPreview
              senderName={replyingTo.sender.shopName ?? replyingTo.sender.name}
              text={replyingTo.deletedForEveryone ? "" : replyingTo.text}
              deletedForEveryone={replyingTo.deletedForEveryone}
              onCancel={onCancelReply}
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1 rounded-2xl border border-(--color-border-default) bg-(--color-bg-page) pr-3 pl-1.5 transition-colors focus-within:border-(--color-brand-primary) focus-within:bg-(--color-bg-surface)">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setEmojiOpen((open) => !open)}
                aria-label="Add emoji"
                aria-expanded={emojiOpen}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-(--color-text-secondary) transition-colors hover:bg-(--color-bg-surface-hover) hover:text-(--color-text-primary)"
              >
                <EmojiEmotionsOutlinedIcon sx={{ fontSize: 20 }} />
              </button>
              {emojiOpen && <ReactionPicker placement="above" onSelect={insertEmoji} onClose={() => setEmojiOpen(false)} />}
            </div>

            <input
              ref={inputRef}
              type="text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                onTyping();
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="h-11 min-w-0 flex-1 border-0 bg-transparent text-base text-(--color-text-primary) outline-none placeholder:text-(--color-text-hint) sm:text-sm"
            />
          </div>

          {extraAction}

          <button
            type="button"
            onClick={handleSend}
            aria-label="Send message"
            disabled={!text.trim()}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-(--color-brand-primary) text-white shadow-(--shadow-sm) transition-colors hover:bg-(--color-brand-primary-hover) disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SendOutlinedIcon sx={{ fontSize: 19 }} />
          </button>
        </div>
      </div>
    </div>
  );
}
