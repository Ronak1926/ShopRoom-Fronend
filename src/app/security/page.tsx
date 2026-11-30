import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LegalDocument from "@/components/public/LegalDocument";
import { SECURITY } from "./_content";

export const metadata: Metadata = pageMetadata({
  title: "Security",
  description: "How CounterCircle protects accounts, conversations and payments.",
  path: "/security",
});

export default function SecurityPage() {
  return <LegalDocument content={SECURITY} />;
}
