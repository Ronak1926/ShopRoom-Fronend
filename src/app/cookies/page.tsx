import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LegalDocument from "@/components/public/LegalDocument";
import { COOKIES } from "./_content";

export const metadata: Metadata = pageMetadata({
  title: "Cookie Policy",
  description: "The cookies and browser storage CounterCircle uses, and why.",
  path: "/cookies",
});

export default function CookiesPage() {
  return <LegalDocument content={COOKIES} />;
}
