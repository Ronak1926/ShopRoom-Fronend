import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LegalDocument from "@/components/public/LegalDocument";
import { TERMS } from "./_content";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description: "The agreement between you and CounterCircle for customers and shopkeepers.",
  path: "/terms",
});

export default function TermsPage() {
  return <LegalDocument content={TERMS} />;
}
