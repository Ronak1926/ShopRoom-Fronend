"use client";

import dynamic from "next/dynamic";
import Link from "next/link";

// Google's sign-in code and the state store behind it are large and only signed-out visitors need them, so they
// load after the invite has painted. The placeholder is the button's size, so nothing jumps when it arrives.
const GoogleJoinButton = dynamic(() => import("./GoogleJoinButton"), {
  ssr: false,
  loading: () => <div className="h-12.5 w-full animate-pulse rounded-lg bg-(--color-bg-surface-hover)" aria-hidden="true" />,
});

interface Props {
  /** The already-encoded `?next=` value that brings them back to this invite once they have an account. */
  next: string;
  /** Google signed them in: join the room right now. */
  onGoogleSignedIn: () => void;
}

/**
 * What someone without an account sees on an invite. Google is first because it is one tap: it signs them in and
 * the page joins the room straight away. Email is the longer road (a form and a confirmation code), and it too
 * returns here and joins automatically.
 */
export default function SignedOutActions({ next, onGoogleSignedIn }: Props) {
  return (
    <>
      <GoogleJoinButton onSignedIn={onGoogleSignedIn} />

      <div className="flex items-center gap-3 text-[12px] text-(--color-auth-ink-muted)">
        <span className="h-px flex-1 bg-(--color-border-default)" />
        or
        <span className="h-px flex-1 bg-(--color-border-default)" />
      </div>

      <Link
        href={`/customer/signup?next=${next}`}
        className="flex h-13 w-full items-center justify-center rounded-lg bg-(--color-auth-primary) text-[15px] font-bold text-white transition-colors hover:bg-(--color-brand-primary-active)"
      >
        Sign up with email
      </Link>
      <p className="text-center text-[13px] text-(--color-auth-ink-muted)">
        Already have an account?{" "}
        <Link href={`/customer/login?next=${next}`} className="font-bold text-(--color-auth-primary)">
          Log in
        </Link>
      </p>
    </>
  );
}
