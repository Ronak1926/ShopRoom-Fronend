import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LegalDocument from "@/components/public/LegalDocument";
import { COMMUNITY_GUIDELINES } from "./_content";

export const metadata: Metadata = pageMetadata({
  title: "Community Guidelines",
  description: "What is and is not acceptable in CounterCircle rooms and notifications.",
  path: "/community-guidelines",
});

export default function CommunityGuidelinesPage() {
  return <LegalDocument content={COMMUNITY_GUIDELINES} />;
}
