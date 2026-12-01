import type { Metadata } from "next";
import OffersView from "./_components/OffersView";

export const metadata: Metadata = { title: "Welcome offer" };

export default function OffersPage() {
  return <OffersView />;
}
