"use client";

import { useState, useRef, useEffect } from "react";
import {
  IconUser,
  IconLogout,
  IconChevronDown,
  IconSettings,
} from "@tabler/icons-react";
import { signOut } from "@/lib/actions/auth";
import {
  clearAssessmentLocalStorage,
  resetAssessmentStores,
} from "@/lib/assessment-local";
import type { Profile } from "@/types/database";
import Image from "next/image";

export function UserDropdown({ profile }: { profile: Profile | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <div className="relative ml-2" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-faint hover:bg-border transition-colors cursor-pointer"
      >
        {profile?.profile_image ? (
          <Image
            src={profile.profile_image}
            alt="Profile"
            width={28}
            height={28}
            className="rounded-full object-cover"
          />
        ) : (
          <span className="w-7 h-7 rounded-full bg-brand-light text-[#085041] flex items-center justify-center text-xs font-semibold">
            {initials}
          </span>
        )}
        <span className="text-sm text-text hidden sm:inline max-w-[120px] truncate">
          {profile?.full_name || "User"}
        </span>
        <IconChevronDown size={14} className="text-muted" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-card border border-border rounded-xl shadow-lg z-200 py-1">
          <div className="px-4 py-3 border-b border-border">
            <div className="text-sm font-medium text-text">{profile?.full_name}</div>
            <div className="text-xs text-muted truncate">{profile?.email}</div>
          </div>
          <a
            href="/profile"
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-text hover:bg-faint transition-colors"
            onClick={() => setOpen(false)}
          >
            <IconSettings size={16} />
            Edit Profile
          </a>
          <button
            onClick={() => {
              clearAssessmentLocalStorage();
              resetAssessmentStores();
              signOut();
            }}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-accent w-full hover:bg-faint transition-colors cursor-pointer"
          >
            <IconLogout size={16} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
