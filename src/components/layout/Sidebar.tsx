"use client";

import {
  IconBrain,
  IconPuzzle,
  IconCards,
  IconGridDots,
  IconNotes,
  IconClockMinus,
  IconRun,
  IconMoodHappy,
  IconUsers,
  IconCalendarStats,
  IconMoodSad,
  IconWalk,
  IconChartLine,
  IconUserSearch,
  IconListDetails,
  IconChartArea,
  IconLeaf,
  IconPill,
  IconCheckbox,
  IconChartBar,
  IconChartScatter,
  IconDownload,
  IconUsersGroup,
  IconForms,
  IconDeviceGamepad,
  IconSettings,
} from "@tabler/icons-react";
import { ROLES, isNavSection, type RoleKey } from "@/data/roles";
import { useAppStore } from "@/store/app-store";

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  "ti-brain": IconBrain,
  "ti-puzzle": IconPuzzle,
  "ti-cards": IconCards,
  "ti-grid-dots": IconGridDots,
  "ti-notes": IconNotes,
  "ti-clock-minus": IconClockMinus,
  "ti-run": IconRun,
  "ti-mood-happy": IconMoodHappy,
  "ti-users": IconUsers,
  "ti-calendar-stats": IconCalendarStats,
  "ti-mood-sad": IconMoodSad,
  "ti-walk": IconWalk,
  "ti-chart-line": IconChartLine,
  "ti-user-search": IconUserSearch,
  "ti-list-details": IconListDetails,
  "ti-chart-area": IconChartArea,
  "ti-leaf": IconLeaf,
  "ti-pill": IconPill,
  "ti-checkbox": IconCheckbox,
  "ti-chart-bar": IconChartBar,
  "ti-chart-scatter": IconChartScatter,
  "ti-download": IconDownload,
  "ti-users-group": IconUsersGroup,
  "ti-forms": IconForms,
  "ti-device-gamepad": IconDeviceGamepad,
  "ti-settings": IconSettings,
};

export function Sidebar() {
  const { currentRole, currentView, setView } = useAppStore();
  const nav = ROLES[currentRole as RoleKey].nav;

  return (
    <div className="w-56 max-sm:w-full bg-card border-r-[1.5px] border-border p-5 px-3 shrink-0 overflow-y-auto max-sm:flex max-sm:flex-wrap max-sm:gap-1 max-sm:border-r-0 max-sm:border-b-[1.5px] max-sm:p-3">
      {nav.map((item, i) => {
        if (isNavSection(item)) {
          return (
            <h3
              key={`section-${i}`}
              className="text-[10px] uppercase tracking-wider text-muted px-2 mb-2 mt-[18px] first:mt-0 max-sm:hidden"
            >
              {item.s}
            </h3>
          );
        }
        const Icon = ICON_MAP[item.icon];
        const isActive = currentView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex items-center gap-2.5 px-2.5 py-[9px] rounded-lg cursor-pointer text-sm transition-all duration-150 border-none w-full text-left font-sans ${
              isActive
                ? "bg-brand-light text-brand font-medium"
                : "bg-transparent text-muted hover:bg-faint hover:text-text"
            }`}
          >
            {Icon && <Icon size={17} className="shrink-0" />}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
