import { EARLY_DATA_URL } from "@/lib/earlyData/bundle";

/**
 * Sends a signed-in page's first requests as soon as this small script arrives, before the page's own JavaScript
 * has loaded (lib/earlyData). It is on the customer and shopkeeper areas only: the public pages have nothing for
 * it to do, so they do not download it. Async, so it does not wait for the stylesheets the way a script written
 * into the page would; high priority, so it is not queued behind the app's own chunks.
 */
export default function EarlyData() {
  return <script async src={EARLY_DATA_URL} fetchPriority="high" />;
}
