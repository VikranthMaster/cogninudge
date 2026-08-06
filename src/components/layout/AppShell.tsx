"use client";

import { Topbar } from "@/components/layout/Topbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/views/MainContent";
import { AssessmentUserSync } from "@/components/assessment/AssessmentUserSync";
import type { Profile } from "@/types/database";

export function AppShell({
  profile,
  userId,
}: {
  profile: Profile | null;
  userId: string;
}) {
  return (
    <>
      <AssessmentUserSync userId={userId} />
      <Topbar profile={profile} />
      <div className="flex min-h-[calc(100vh-62px)] max-sm:flex-col">
        <Sidebar />
        <main className="flex-1 p-7 px-8 overflow-y-auto max-h-[calc(100vh-62px)] max-sm:max-h-none">
          <MainContent />
        </main>
      </div>
    </>
  );
}
