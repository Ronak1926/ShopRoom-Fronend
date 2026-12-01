"use client";

import { useMemo, useState } from "react";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import DeleteSweepOutlinedIcon from "@mui/icons-material/DeleteSweepOutlined";
import Avatar from "@/components/ui/Avatar";
import ShareModal from "@/components/ui/ShareModal";
import InfoTile from "./InfoTile";
import type { RoomDetails } from "./types";

interface RoomInfoPanelProps {
  room: RoomDetails;
  onClearChat: () => void;
  /** Who is looking at the room: it decides the wording of the shared link and whether the QR poster is offered. */
  audience: "shopkeeper" | "customer";
}

const CARD = "rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface)";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Full-page Room Info. The shop's identity and the two actions sit in a card on the
 * left; About and the shop's details fill the rest of the width, stacking into one
 * column on a phone. Sharing is a button here rather than its own tab, opening the
 * same ShareModal used elsewhere in the app (e.g. the dashboard's Quick Actions).
 */
export default function RoomInfoPanel({ room, onClearChat, audience }: RoomInfoPanelProps) {
  const [showShare, setShowShare] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const inviteLink = useMemo(
    () =>
      typeof window !== "undefined" ? `${window.location.origin}/join/${room.inviteCode}` : "",
    [room.inviteCode],
  );

  return (
    <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-(--color-bg-page)">
      <div className="mx-auto grid w-full max-w-(--width-content-max) gap-4 p-4 sm:p-6 lg:grid-cols-3 lg:items-start">
        {/* Identity + actions */}
        <section className={`${CARD} overflow-hidden lg:col-span-1`}>
          <div className="h-20 bg-brand-gradient" />
          <div className="flex flex-col items-center gap-4 px-5 pb-5 text-center">
            <Avatar name={room.shopName} src={room.logoUrl} size="xl" className="-mt-10 ring-4 ring-(--color-bg-surface)" />
            <div>
              <h1 className="text-xl leading-snug font-bold wrap-break-word text-(--color-text-primary)">{room.shopName}</h1>
              <span className="mt-2 inline-block rounded-full bg-(--color-brand-primary-light) px-3 py-1 text-[12px] font-semibold text-(--color-brand-primary)">
                {room.category}
              </span>
            </div>

            <div className="flex w-full flex-col gap-2">
              {/* Share — button, not its own tab; opens the site's common share modal */}
              <button
                type="button"
                onClick={() => setShowShare(true)}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-(--color-brand-primary) text-sm font-semibold text-white transition-colors hover:bg-(--color-brand-primary-hover)"
              >
                <ShareOutlinedIcon sx={{ fontSize: 18 }} />
                Share Room Link
              </button>

              {/* Clear Chat — wipes this participant's own view only, never
                  affects the shared room history for anyone else. */}
              {confirmingClear ? (
                <div className="rounded-xl border border-(--color-danger) bg-(--color-danger-light) p-3 text-left">
                  <p className="m-0 text-[13px] text-(--color-danger-text)">
                    Clear all messages for you? This won&apos;t affect other members.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingClear(false)}
                      className="h-9 flex-1 cursor-pointer rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) text-[13px] font-semibold text-(--color-text-secondary) hover:bg-(--color-bg-surface-hover)"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClearChat();
                        setConfirmingClear(false);
                      }}
                      className="h-9 flex-1 cursor-pointer rounded-lg border-0 bg-(--color-danger) text-[13px] font-semibold text-white hover:bg-(--color-danger-hover)"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingClear(true)}
                  className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-(--color-border-default) bg-(--color-bg-surface) text-sm font-semibold text-(--color-danger) transition-colors hover:bg-(--color-danger-light)"
                >
                  <DeleteSweepOutlinedIcon sx={{ fontSize: 18 }} />
                  Clear Chat
                </button>
              )}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-4 lg:col-span-2">
          {room.description && (
            <section className={`${CARD} p-5`}>
              <h2 className="mb-2 text-[15px] font-bold text-(--color-text-primary)">About</h2>
              <p className="m-0 text-[14px] leading-relaxed wrap-break-word text-(--color-text-secondary)">{room.description}</p>
            </section>
          )}

          <section className={`${CARD} p-5`}>
            <h2 className="mb-3 text-[15px] font-bold text-(--color-text-primary)">Shop Details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoTile icon={<PlaceOutlinedIcon sx={{ fontSize: 18 }} />} label="Address" className="sm:col-span-2">
                {room.address}
                <br />
                {room.city}, {room.state} – {room.pincode}
              </InfoTile>
              <InfoTile icon={<LocalPhoneOutlinedIcon sx={{ fontSize: 18 }} />} label="Phone">
                <a href={`tel:${room.phoneNumber}`} className="transition-colors hover:text-(--color-brand-primary)">
                  {room.phoneNumber}
                </a>
              </InfoTile>
              <InfoTile icon={<PeopleOutlinedIcon sx={{ fontSize: 18 }} />} label="Members">
                {room.membersCount} {room.membersCount === 1 ? "person" : "people"} in this room
              </InfoTile>
              <InfoTile icon={<CalendarTodayOutlinedIcon sx={{ fontSize: 17 }} />} label="Created" className="sm:col-span-2">
                {formatDate(room.createdAt)}
              </InfoTile>
            </div>
          </section>
        </div>
      </div>

      {showShare && (
        <ShareModal
          inviteLink={inviteLink}
          shopName={room.shopName}
          audience={audience}
          posterHref={audience === "shopkeeper" ? "/shopkeeper/poster" : undefined}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}
