import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { IntakeWizard } from "@/components/intake/IntakeWizard";
import { isProfileComplete } from "@/types/database";

export default async function IntakePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // If basic profile is incomplete, force them there first
  if (!isProfileComplete(profile)) {
    redirect("/profile");
  }

  // If intake is already complete, don't let them re-do it here
  if (profile?.intake_completed) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pt-8">
      <IntakeWizard profile={profile} />
    </div>
  );
}
