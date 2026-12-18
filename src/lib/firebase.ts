import { app } from "./firebaseApp";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  initializeAuth,
} from "firebase/auth";

export { app };

/**
 * Initialised without the popup/redirect resolver on purpose. getAuth() installs it, and that makes
 * every page that touches auth download Google's `apis.google.com` script and open a hidden
 * `firebaseapp.com` iframe straight away, whether or not anyone signs in with Google. Sign-in calls
 * pass `popupResolver` themselves, so that cost is only paid when someone clicks the button.
 */
function createAuth() {
  try {
    return initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence] });
  } catch {
    // Already initialised (hot reload in development).
    return getAuth(app);
  }
}

export const firebaseAuth = createAuth();
export const popupResolver = browserPopupRedirectResolver;
export const googleProvider = new GoogleAuthProvider();
