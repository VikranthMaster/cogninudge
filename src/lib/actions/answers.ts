"use server";

import { createClient } from "@/lib/supabase/server";

export async function saveAnswer(question: string, selectedOption: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("user_answers").upsert(
    {
      user_id: user.id,
      question,
      selected_option: selectedOption,
    },
    { onConflict: "user_id,question" }
  );

  if (error) return { error: error.message };
  return { success: true };
}

export async function getUserAnswers() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("user_answers")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error) return [];
  return data || [];
}

export async function saveSession(metadata: Record<string, unknown>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("sessions_history").insert({
    user_id: user.id,
    metadata,
  });

  if (error) return { error: error.message };
  return { success: true };
}

export async function clearAssessmentAnswers(setId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { data: answers } = await supabase
    .from("user_answers")
    .select("question")
    .eq("user_id", user.id)
    .like("question", `${setId}:%`);

  if (answers?.length) {
    await supabase
      .from("user_answers")
      .delete()
      .eq("user_id", user.id)
      .like("question", `${setId}:%`);
  }

  return { success: true };
}
