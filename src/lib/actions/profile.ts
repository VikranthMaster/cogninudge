"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type ProfileFormData = {
  full_name: string;
  age: number;
  gender: string;
  occupation: string;
  weight: number;
  height: number;
  email: string;
  about?: string;
};

export type ProfileResult = { error?: string; fieldErrors?: Record<string, string> };

export async function updateProfile(
  data: ProfileFormData
): Promise<ProfileResult> {
  const fieldErrors: Record<string, string> = {};

  if (!data.full_name?.trim()) fieldErrors.full_name = "Full name is required";
  if (!data.age || isNaN(data.age)) fieldErrors.age = "Valid age is required";
  if (!data.gender?.trim()) fieldErrors.gender = "Gender is required";
  if (!data.occupation?.trim()) fieldErrors.occupation = "Occupation is required";
  if (!data.weight || isNaN(data.weight)) fieldErrors.weight = "Valid weight is required";
  if (!data.height || isNaN(data.height)) fieldErrors.height = "Valid height is required";

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      full_name: data.full_name.trim(),
      age: data.age,
      gender: data.gender.trim(),
      occupation: data.occupation.trim(),
      weight: data.weight,
      height: data.height,
      email: data.email,
      about: data.about?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/profile");
  redirect("/");
}

export async function uploadProfileImage(
  formData: FormData
): Promise<{ url?: string; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const file = formData.get("file") as File;
  if (!file || file.size === 0) return { error: "No file provided" };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${user.id}/avatar.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("profile-images")
    .upload(path, file, { upsert: true });

  if (uploadError) return { error: uploadError.message };

  const {
    data: { publicUrl },
  } = supabase.storage.from("profile-images").getPublicUrl(path);

  await supabase
    .from("profiles")
    .update({ profile_image: publicUrl })
    .eq("id", user.id);

  revalidatePath("/profile");
  return { url: publicUrl };
}

export async function getProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return profile;
}
