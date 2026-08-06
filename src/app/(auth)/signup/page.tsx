"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { signUp } from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";

export default function SignUpPage() {
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const email = form.get("email") as string;
    const password = form.get("password") as string;
    const confirm = form.get("confirm") as string;

    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    startTransition(async () => {
      const result = await signUp(email, password);
      if (result?.error) setError(result.error);
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-brand">
            Cogni<span className="text-accent">Nudge</span>
          </h1>
          <p className="text-sm text-muted mt-2">Create your account</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-card border border-border rounded-2xl p-8 shadow-sm"
        >
          {error && (
            <div className="mb-4 p-3 bg-accent-light text-[#712B13] rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="email" className="block text-sm text-muted mb-1.5">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full px-3.5 py-2.5 border-[1.5px] border-border rounded-lg text-sm outline-none focus:border-brand bg-card"
              placeholder="you@example.com"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="block text-sm text-muted mb-1.5">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="new-password"
              minLength={6}
              className="w-full px-3.5 py-2.5 border-[1.5px] border-border rounded-lg text-sm outline-none focus:border-brand bg-card"
              placeholder="••••••••"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="confirm" className="block text-sm text-muted mb-1.5">
              Confirm Password
            </label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              required
              autoComplete="new-password"
              minLength={6}
              className="w-full px-3.5 py-2.5 border-[1.5px] border-border rounded-lg text-sm outline-none focus:border-brand bg-card"
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" className="w-full justify-center" disabled={isPending}>
            {isPending ? "Creating account..." : "Sign Up"}
          </Button>

          <p className="text-center text-sm text-muted mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-brand font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
