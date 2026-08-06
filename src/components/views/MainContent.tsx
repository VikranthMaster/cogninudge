"use client";

import { useAppStore } from "@/store/app-store";
import { AssessmentsView } from "./AssessmentsView";
import { BrainGamesView } from "./BrainGamesView";
import { MemoryGameView } from "./MemoryGameView";
import { SudokuView } from "./SudokuView";
import { NotesView } from "./NotesView";
import { ForgetLogView } from "./ForgetLogView";
import { WorkoutView } from "./WorkoutView";
import { JokesView } from "./JokesView";
import { SocialView } from "./SocialView";
import {
  CGDailyView,
  CGMemoryView,
  CGMoodView,
  CGPhysicalView,
  CGHistoryView,
} from "./CaregiverViews";
import {
  CLOverviewView,
  CLLogsView,
  CLChartsView,
  CLLifestyleView,
  CLMedsView,
  CLTasksView,
} from "./ClinicianViews";
import { ResCohortView, ResPatternsView, ResExportView } from "./ResearcherViews";
import { AdmUsersView, AdmQuestionsView, AdmGamesView, AdmSettingsView } from "./AdminViews";
import { Card } from "@/components/ui/Card";

const VIEW_MAP: Record<string, React.ComponentType> = {
  assessments: AssessmentsView,
  "brain-games": BrainGamesView,
  "memory-game": MemoryGameView,
  sudoku: SudokuView,
  notes: NotesView,
  "forget-log": ForgetLogView,
  workout: WorkoutView,
  jokes: JokesView,
  social: SocialView,
  "cg-daily": CGDailyView,
  "cg-memory": CGMemoryView,
  "cg-mood": CGMoodView,
  "cg-physical": CGPhysicalView,
  "cg-history": CGHistoryView,
  "cl-overview": CLOverviewView,
  "cl-logs": CLLogsView,
  "cl-charts": CLChartsView,
  "cl-lifestyle": CLLifestyleView,
  "cl-meds": CLMedsView,
  "cl-tasks": CLTasksView,
  "res-cohort": ResCohortView,
  "res-patterns": ResPatternsView,
  "res-export": ResExportView,
  "adm-users": AdmUsersView,
  "adm-questions": AdmQuestionsView,
  "adm-games": AdmGamesView,
  "adm-settings": AdmSettingsView,
};

export function MainContent() {
  const { currentView } = useAppStore();
  const View = VIEW_MAP[currentView];

  if (!View) {
    return (
      <Card>
        <p>Coming soon.</p>
      </Card>
    );
  }

  return <View />;
}
