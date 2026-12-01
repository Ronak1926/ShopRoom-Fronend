import type { Metadata } from "next";
import { shareTags } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import JoinInvite from "./_components/JoinInvite";
import { getInviteShare } from "./_utils/getInviteShare";
import { inviteDescription, inviteTitle } from "./_utils/inviteShare";

interface PageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ autojoin?: string }>;
}

const FALLBACK_TITLE = `Join a shop's room on ${SITE_NAME}`;
const FALLBACK_DESCRIPTION = "You've been invited to a shop's room. Join to chat with the shop and get updates on new arrivals, offers and restocks.";

// Link previews (WhatsApp, iMessage, Slack, X) read these tags, so an invite names the shop it is for.
// The share image comes from ./opengraph-image.
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const share = await getInviteShare(code);

  const title = share ? inviteTitle(share.shopName) : FALLBACK_TITLE;
  const description = share ? inviteDescription(share) : FALLBACK_DESCRIPTION;

  return {
    title: { absolute: title },
    description,
    // Invite links are for the people they were shared with, not for search results.
    robots: { index: false, follow: false },
    ...shareTags({ title, description, path: `/join/${encodeURIComponent(code)}` }),
  };
}

export default async function JoinPage({ params, searchParams }: PageProps) {
  const { code } = await params;
  const { autojoin } = await searchParams;
  return <JoinInvite code={code} autoJoin={autojoin === "1"} />;
}
