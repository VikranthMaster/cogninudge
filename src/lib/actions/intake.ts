"use server";

import { createClient } from "@/lib/supabase/server";
import { IntakeFormData, calculateRiskScore } from "@/lib/risk-scoring";
import { saveAnswer } from "@/lib/actions/answers";

export async function submitIntakeForm(data: IntakeFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  // Calculate risk score
  const { totalScore, breakdown } = calculateRiskScore(data);

  // Save all fields to user_answers
  const answersToSave = Object.entries(data).map(([key, value]) => ({
    user_id: user.id,
    question: `intake:${key}`,
    selected_option: String(value),
  }));

  // Save risk score and breakdown
  answersToSave.push({
    user_id: user.id,
    question: "intake:risk_score",
    selected_option: JSON.stringify({ totalScore, breakdown }),
  });

  const { error: answersError } = await supabase
    .from("user_answers")
    .upsert(answersToSave, { onConflict: "user_id,question" });

  if (answersError) return { error: answersError.message };

  // Update profile intake_completed flag
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ intake_completed: true })
    .eq("id", user.id);

  if (profileError) return { error: profileError.message };

  return { success: true };
}
