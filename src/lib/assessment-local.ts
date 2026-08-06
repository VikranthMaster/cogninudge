import { useAssessmentStore } from "@/store/app-store";
import { useAce3Store } from "@/store/ace3-store";

export const ACTIVE_USER_KEY = "cogninudge-active-user-id";

const LEGACY_KEYS = ["cogninudge-assessment", "cogninudge-ace3"] as const;

/** Remove all assessment-related localStorage (legacy global + per-user keys). */
export function clearAssessmentLocalStorage(userId?: string) {
  if (typeof window === "undefined") return;

  for (const key of LEGACY_KEYS) {
    localStorage.removeItem(key);
  }

  if (userId) {
    localStorage.removeItem(`cogninudge-assessment-${userId}`);
    localStorage.removeItem(`cogninudge-ace3-${userId}`);
  } else {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        key?.startsWith("cogninudge-assessment-") ||
        key?.startsWith("cogninudge-ace3-")
      ) {
        localStorage.removeItem(key);
      }
    }
  }

  sessionStorage.removeItem(ACTIVE_USER_KEY);
}

export function resetAssessmentStores() {
  useAssessmentStore.getState().resetForNewUser();
  useAce3Store.getState().reset();
}

export function userStorageKey(base: string, userId: string) {
  return `${base}-${userId}`;
}
