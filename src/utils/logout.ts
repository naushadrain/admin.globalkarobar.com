import { TOKEN_NAME } from "../constant/constant";

export const LOGOUT_REASON_KEY = "logoutReason";

let isLoggingOut = false;

// Clears the session and sends the user to the login page.
// The reason is shown as a toast after the reload (see AuthProvider).
export const forceLogout = (reason = "Session expired. Please login again.") => {
  if (typeof window === "undefined" || isLoggingOut) return;
  isLoggingOut = true;

  localStorage.removeItem(TOKEN_NAME);
  sessionStorage.setItem(LOGOUT_REASON_KEY, reason);
  window.location.replace("/login");
};
