"use client";

import {
  IconUser,
  IconHeart,
  IconStethoscope,
  IconMicroscope,
  IconShield,
} from "@tabler/icons-react";
import { ROLE_LABELS, type RoleKey } from "@/data/roles";
import { useAppStore } from "@/store/app-store";
import { UserDropdown } from "./UserDropdown";
import type { Profile } from "@/types/database";

const ICON_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  "ti-user": IconUser,
  "ti-heart": IconHeart,
  "ti-stethoscope": IconStethoscope,
  "ti-microscope": IconMicroscope,
  "ti-shield": IconShield,
};

export function Topbar({ profile }: { profile: Profile | null }) {
  const { currentRole, setRole } = useAppStore();

  return (
    <div className="bg-card border-b-[1.5px] border-border flex items-center px-6 h-[62px] gap-4 sticky top-0 z-100 shadow-[0_1px_4px_rgba(0,0,0,0.05)]">
      <div className="font-serif text-2xl text-brand tracking-[-0.5px] shrink-0">
        Cogni<span className="text-accent">Nudge</span>{" "}
        <span className="text-[11px] text-muted tracking-[0.3px] ml-0.5 align-middle font-sans">
          Early Detection Platform
        </span>
      </div>

      <div className="flex gap-1 ml-auto flex-wrap items-center">
        {ROLE_LABELS.map(({ key, label, icon }) => {
          const Icon = ICON_MAP[icon];
          return (
            <button
              key={key}
              onClick={() => setRole(key as RoleKey)}
              className={`px-[15px] py-[7px] rounded-[20px] border cursor-pointer text-[13px] font-sans transition-all duration-200 flex items-center gap-1.5 ${
                currentRole === key
                  ? "bg-brand text-white border-brand"
                  : "bg-transparent text-muted border-border hover:bg-faint hover:text-text"
              }`}
            >
              {Icon && (
                <span className="hidden sm:block">
                  <Icon size={16} />
                </span>
              )}
              {label}
            </button>
          );
        })}
        <UserDropdown profile={profile} />
      </div>
    </div>
  );
}
