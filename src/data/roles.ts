export type NavSection = { s: string };
export type NavItem = { id: string; icon: string; label: string };
export type NavEntry = NavSection | NavItem;

export function isNavSection(entry: NavEntry): entry is NavSection {
  return "s" in entry;
}

export type RoleKey = "patient" | "caregiver" | "clinician" | "researcher" | "admin";

export const ROLES: Record<RoleKey, { nav: NavEntry[] }> = {
  patient: {
    nav: [
      { s: "Assessment" },
      { id: "assessments", icon: "ti-brain", label: "Cognitive Assessments" },
      { s: "Wellness" },
      { id: "brain-games", icon: "ti-puzzle", label: "Brain Games" },
      { id: "memory-game", icon: "ti-cards", label: "Memory Match" },
      { id: "sudoku", icon: "ti-grid-dots", label: "Sudoku" },
      { s: "My Day" },
      { id: "notes", icon: "ti-notes", label: "My Notes" },
      { id: "forget-log", icon: "ti-clock-minus", label: "Forgot Today" },
      { id: "workout", icon: "ti-run", label: "Activity & Fitness" },
      { s: "Connect" },
      { id: "jokes", icon: "ti-mood-happy", label: "Jokes Corner" },
      { id: "social", icon: "ti-users", label: "Community" },
    ],
  },
  caregiver: {
    nav: [
      { s: "Today's Observations" },
      { id: "cg-daily", icon: "ti-calendar-stats", label: "Daily Log" },
      { id: "cg-memory", icon: "ti-brain", label: "Memory Events" },
      { id: "cg-mood", icon: "ti-mood-sad", label: "Mood & Behaviour" },
      { id: "cg-physical", icon: "ti-walk", label: "Physical Activity" },
      { s: "History" },
      { id: "cg-history", icon: "ti-chart-line", label: "Trends" },
    ],
  },
  clinician: {
    nav: [
      { s: "Patient" },
      { id: "cl-overview", icon: "ti-user-search", label: "Patient Lookup" },
      { id: "cl-logs", icon: "ti-list-details", label: "Combined Logs" },
      { id: "cl-charts", icon: "ti-chart-area", label: "Progress Charts" },
      { s: "Care Plan" },
      { id: "cl-lifestyle", icon: "ti-leaf", label: "Lifestyle Recs" },
      { id: "cl-meds", icon: "ti-pill", label: "Medication" },
      { id: "cl-tasks", icon: "ti-checkbox", label: "Tracking Tasks" },
    ],
  },
  researcher: {
    nav: [
      { s: "Anonymised Data" },
      { id: "res-cohort", icon: "ti-chart-bar", label: "Cohort Overview" },
      { id: "res-patterns", icon: "ti-chart-scatter", label: "Symptom Patterns" },
      { id: "res-export", icon: "ti-download", label: "Data Export" },
    ],
  },
  admin: {
    nav: [
      { s: "Platform" },
      { id: "adm-users", icon: "ti-users-group", label: "User Management" },
      { id: "adm-questions", icon: "ti-forms", label: "Question Bank" },
      { id: "adm-games", icon: "ti-device-gamepad", label: "Games Config" },
      { id: "adm-settings", icon: "ti-settings", label: "App Settings" },
    ],
  },
};

export const ROLE_LABELS: { key: RoleKey; label: string; icon: string }[] = [
  { key: "patient", label: "Patient", icon: "ti-user" },
  { key: "caregiver", label: "Caregiver", icon: "ti-heart" },
  { key: "clinician", label: "Clinician", icon: "ti-stethoscope" },
  { key: "researcher", label: "Researcher", icon: "ti-microscope" },
  { key: "admin", label: "Admin", icon: "ti-shield" },
];
