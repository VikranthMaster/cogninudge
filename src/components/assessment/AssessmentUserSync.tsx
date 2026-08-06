"use client";

import { useEffect } from "react";
import {
  ACTIVE_USER_KEY,
  clearAssessmentLocalStorage,
  resetAssessmentStores,
} from "@/lib/assessment-local";
import { createClient } from "@/lib/supabase/client";
import { useAssessmentStore } from "@/store/app-store";

const VALID_SET_IDS = new Set(["ace3", "moca", "smmse"]);

function answersToMap(
  answers: { question: string; selected_option: string }[]
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const a of answers) {
    const setId = a.question.split(":")[0];
    if (VALID_SET_IDS.has(setId)) {
      map[a.question] = a.selected_option;
    }
  }
  return map;
}

/** Resets client assessment state when the logged-in user changes; loads answers from Supabase. */
export function AssessmentUserSync({ userId }: { userId: string }) {
  useEffect(() => {
    if (!userId) return;

    const previousUser = sessionStorage.getItem(ACTIVE_USER_KEY);

    if (previousUser !== userId) {
      clearAssessmentLocalStorage(previousUser ?? undefined);
      resetAssessmentStores();
      sessionStorage.setItem(ACTIVE_USER_KEY, userId);
    }

    let cancelled = false;
    const supabase = createClient();

    (async () => {
      useAssessmentStore.getState().setLoaded(false);

      await supabase
        .from("user_answers")
        .delete()
        .eq("user_id", userId)
        .like("question", "mmse:%");

      const { data: answers } = await supabase
        .from("user_answers")
        .select("question, selected_option")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });
      if (cancelled) return;

      useAssessmentStore.getState().setSavedAnswers(answersToMap(answers ?? []));
      useAssessmentStore.getState().setLoaded(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  return null;
}
