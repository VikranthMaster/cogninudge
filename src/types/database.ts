export type Profile = {
  id: string;
  full_name: string | null;
  age: number | null;
  gender: string | null;
  occupation: string | null;
  weight: number | null;
  height: number | null;
  email: string | null;
  profile_image: string | null;
  about: string | null;
  intake_completed: boolean | null;
  created_at: string;
  updated_at: string;
};

export type UserAnswer = {
  id: string;
  user_id: string;
  question: string;
  selected_option: string;
  created_at: string;
};

export type SessionHistory = {
  id: string;
  user_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export function isProfileComplete(profile: Profile | null): boolean {
  if (!profile) return false;
  return Boolean(
    profile.full_name?.trim() &&
      profile.age != null &&
      profile.gender?.trim() &&
      profile.occupation?.trim() &&
      profile.weight != null &&
      profile.height != null
  );
}
