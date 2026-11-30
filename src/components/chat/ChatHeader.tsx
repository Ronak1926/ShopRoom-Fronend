import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import Avatar from "@/components/ui/Avatar";
import type { ChatTab, RoomDetails } from "./types";

interface ChatHeaderProps {
  room: RoomDetails;
  activeTab: ChatTab;
  onTabChange: (tab: ChatTab) => void;
}

const TABS: { id: ChatTab; label: string; Icon: typeof ForumOutlinedIcon }[] = [
  { id: "chat", label: "Chat", Icon: ForumOutlinedIcon },
  { id: "info", label: "Room Info", Icon: InfoOutlinedIcon },
  { id: "members", label: "Members", Icon: PeopleOutlinedIcon },
];

/** The one chat top bar, identical for the customer and shopkeeper room
 * views. Shop identity on the left; a segmented control swaps the page's main
 * content pane in place — no modal, no navigation. On a phone the control
 * drops to its own full-width row so nothing is squeezed. */
export default function ChatHeader({ room, activeTab, onTabChange }: ChatHeaderProps) {
  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-(--color-border-default) bg-(--color-bg-surface) px-4 py-2.5 sm:px-5">
      <button
        type="button"
        onClick={() => onTabChange("chat")}
        title="Back to chat"
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left sm:flex-none"
      >
        <Avatar name={room.shopName} src={room.logoUrl} size="lg" />
        <span className="min-w-0">
          <span className="block truncate text-[16px] leading-tight font-bold text-(--color-text-primary)">{room.shopName}</span>
          <span className="mt-0.5 block truncate text-xs text-(--color-text-secondary)">
            {room.membersCount} {room.membersCount === 1 ? "member" : "members"} · {room.category}
          </span>
        </span>
      </button>

      <div
        role="tablist"
        aria-label="Room sections"
        className="order-last flex w-full gap-1 rounded-xl bg-(--color-bg-page) p-1 sm:order-none sm:ml-auto sm:w-auto"
      >
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(id)}
              className={`flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 px-3 text-[13px] font-semibold whitespace-nowrap transition-colors sm:flex-none ${
                active
                  ? "bg-(--color-bg-surface) text-(--color-brand-primary) shadow-(--shadow-xs)"
                  : "bg-transparent text-(--color-text-secondary) hover:text-(--color-text-primary)"
              }`}
            >
              <Icon sx={{ fontSize: 16 }} />
              {label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
