"use client";

import { ContinueWithGoogle } from "@/components/ui/ContinueWithGoogle";
import { Providers } from "@/store/Providers";

/**
 * "Continue with Google" for the invite page. The sign-in button needs the app's state store, which the invite
 * route deliberately does not load (it must open fast on a phone), so the store comes with the button and both
 * are loaded together, only for visitors who are signed out (see SignedOutActions).
 */
export default function GoogleJoinButton({ onSignedIn }: { onSignedIn: () => void }) {
  return (
    <Providers>
      <ContinueWithGoogle onSignedIn={onSignedIn} />
    </Providers>
  );
}
