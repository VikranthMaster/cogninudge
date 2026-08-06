"use client";

import { useState, useTransition, useRef } from "react";
import { updateProfile, uploadProfileImage } from "@/lib/actions/profile";
import { Button } from "@/components/ui/Button";
import type { Profile } from "@/types/database";
import toast from "react-hot-toast";
import Image from "next/image";

const GENDERS = ["Male", "Female", "Non-binary", "Prefer not to say", "Other"];

export function ProfileForm({
  profile,
  email,
}: {
  profile: Profile | null;
  email: string;
}) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(profile?.profile_image || "");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});
    const form = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await updateProfile({
        full_name: form.get("full_name") as string,
        age: Number(form.get("age")),
        gender: form.get("gender") as string,
        occupation: form.get("occupation") as string,
        weight: Number(form.get("weight")),
        height: Number(form.get("height")),
        email,
        about: (form.get("about") as string) || undefined,
      });

      if (result?.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      } else if (result?.error) {
        toast.error(result.error);
      }
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    const result = await uploadProfileImage(formData);
    setUploading(false);

    if (result.error) {
      toast.error(result.error);
    } else if (result.url) {
      setImageUrl(result.url);
      toast.success("Profile picture uploaded");
    }
  };

  return (
    <div className="min-h-screen bg-bg py-12 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-brand">
            Complete Your Profile
          </h1>
          <p className="text-sm text-muted mt-2">
            Tell us a bit about yourself to personalize your experience
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-5"
        >
          <div className="flex flex-col items-center gap-3">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt="Profile"
                width={80}
                height={80}
                className="rounded-full object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-brand-light text-brand flex items-center justify-center text-2xl font-semibold">
                ?
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Upload Photo (optional)"}
            </Button>
          </div>

          <Field
            label="Full Name *"
            name="full_name"
            defaultValue={profile?.full_name || ""}
            error={fieldErrors.full_name}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Age *"
              name="age"
              type="number"
              defaultValue={profile?.age?.toString() || ""}
              error={fieldErrors.age}
              required
              min={1}
              max={120}
            />
            <div>
              <label className="block text-sm text-muted mb-1.5">Gender *</label>
              <select
                name="gender"
                defaultValue={profile?.gender || ""}
                required
                className="w-full px-3.5 py-2.5 border-[1.5px] border-border rounded-lg text-sm outline-none focus:border-brand bg-card"
              >
                <option value="">Select...</option>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              {fieldErrors.gender && (
                <p className="text-xs text-accent mt-1">{fieldErrors.gender}</p>
              )}
            </div>
          </div>

          <Field
            label="Occupation *"
            name="occupation"
            defaultValue={profile?.occupation || ""}
            error={fieldErrors.occupation}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Weight (kg) *"
              name="weight"
              type="number"
              step="0.1"
              defaultValue={profile?.weight?.toString() || ""}
              error={fieldErrors.weight}
              required
              min={1}
            />
            <Field
              label="Height (cm) *"
              name="height"
              type="number"
              step="0.1"
              defaultValue={profile?.height?.toString() || ""}
              error={fieldErrors.height}
              required
              min={1}
            />
          </div>

          <Field
            label="Email"
            name="email_display"
            defaultValue={email}
            disabled
          />

          <div>
            <label className="block text-sm text-muted mb-1.5">
              About Me (optional)
            </label>
            <textarea
              name="about"
              defaultValue={profile?.about || ""}
              rows={3}
              className="w-full px-3.5 py-2.5 border-[1.5px] border-border rounded-lg text-sm outline-none focus:border-brand bg-card resize-y"
              placeholder="Anything you'd like us to know..."
            />
          </div>

          <Button type="submit" className="w-full justify-center" disabled={isPending}>
            {isPending ? "Saving..." : "Complete Profile & Continue"}
          </Button>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  error,
  required,
  disabled,
  min,
  max,
  step,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm text-muted mb-1.5">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        className="w-full px-3.5 py-2.5 border-[1.5px] border-border rounded-lg text-sm outline-none focus:border-brand bg-card disabled:bg-faint disabled:text-muted"
      />
      {error && <p className="text-xs text-accent mt-1">{error}</p>}
    </div>
  );
}
