"use client";

import { useEffect, useMemo, useState } from "react";
import ChatHeader from "@/components/chat/ChatHeader";
import CouponBanner from "@/components/offers/CouponBanner";
import { fetchMyCoupons, type MyCoupon } from "@/features/offers/api";
import RoomInfoPanel from "@/components/chat/RoomInfoPanel";
import MembersPanel from "@/components/chat/MembersPanel";
import MessageFeed from "@/components/chat/MessageFeed";
import Composer from "@/components/chat/Composer";
import { useRoomChat, type ChatMessage } from "@/hooks/useRoomChat";
import { signedInAccountId } from "@/utils/session";
import type { ChatTab, RoomDetails } from "@/components/chat/types";

export default function CustomerRoom({ room }: { room: RoomDetails }) {
  const [activeTab, setActiveTab] = useState<ChatTab>("chat");
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const myCustomerId = useMemo(() => signedInAccountId("customer"), []);
  const [coupon, setCoupon] = useState<MyCoupon | null>(null);

  // The welcome coupon is a bonus on top of the chat, so a failed lookup just means no banner: the room itself still works.
  useEffect(() => {
    let cancelled = false;
    fetchMyCoupons()
      .then((all) => !cancelled && setCoupon(all.find((c) => c.roomId === room.roomId && c.status === "active") ?? null))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [room.roomId]);
  const {
    messages,
    typingUsers,
    onlineCustomerIds,
    seenIneligibleIds,
    loading,
    sendMessage,
    notifyTyping,
    editMessage,
    deleteMessage,
    reactToMessage,
    clearChat,
  } = useRoomChat(room.roomId, "customer");

  return (
    // min-h-0 matters: on a phone the page stacks the nav bar above this pane in a fixed-height
    // column, and without it the pane grows to its content instead of letting the panels scroll.
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-(--color-bg-page)">
      <ChatHeader room={room} activeTab={activeTab} onTabChange={setActiveTab} />
      {coupon && <CouponBanner coupon={coupon} />}

      {activeTab === "chat" && (
        <>
          <MessageFeed
            messages={messages}
            typingUsers={typingUsers}
            loading={loading}
            isOwnMessage={(m) => m.senderType === "CUSTOMER" && m.sender.id === myCustomerId}
            currentViewerId={myCustomerId}
            seenIneligibleIds={seenIneligibleIds}
            onReply={setReplyingTo}
            onEdit={editMessage}
            onDelete={deleteMessage}
            onReact={reactToMessage}
            emptyHint={`Say hello to ${room.shopName}!`}
          />
          <Composer
            onSend={sendMessage}
            onTyping={notifyTyping}
            replyingTo={replyingTo}
            onCancelReply={() => setReplyingTo(null)}
            placeholder="Ask the shop anything..."
          />
        </>
      )}

      {activeTab === "info" && <RoomInfoPanel room={room} onClearChat={clearChat} audience="customer" />}

      {activeTab === "members" && (
        <MembersPanel roomId={room.roomId} role="customer" onlineCustomerIds={onlineCustomerIds} />
      )}
    </div>
  );
}
