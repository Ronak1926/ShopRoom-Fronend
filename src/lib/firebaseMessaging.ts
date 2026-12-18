/**
 * lib/firebaseMessaging.ts — lazy FCM messaging singleton. Returns null
 * instead of throwing when push isn't supported (SSR, Safari quirks) so
 * callers can degrade gracefully rather than crash.
 */

import type { Messaging } from "firebase/messaging";
import { loadMessagingSdk } from "@/features/push/pushEvents";

let messagingInstance: Messaging | null = null;

export async function getMessagingIfSupported(): Promise<Messaging | null> {
  if (typeof window === "undefined") return null;
  // Both are fetched here, not imported at the top, so a page that never uses push downloads neither of them.
  const [{ getMessaging, isSupported }, { app }] = await Promise.all([loadMessagingSdk(), import("./firebaseApp")]);
  if (!(await isSupported())) return null;
  if (!messagingInstance) messagingInstance = getMessaging(app);
  return messagingInstance;
}
