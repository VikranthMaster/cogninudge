/**
 * Clean all assessment data from Supabase.
 * Requires SUPABASE_SERVICE_ROLE_KEY in .env.local (Project Settings → API → service_role).
 *
 * Usage: node scripts/clean-db.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function loadEnv() {
  try {
    const raw = readFileSync(resolve(root, ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const m = line.match(/^([^#=]+)=(.*)$/);
      if (m) process.env[m[1].trim()] = m[2].trim();
    }
  } catch {
    /* ignore */
  }
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL");
  process.exit(1);
}

if (!serviceKey) {
  console.log("No SUPABASE_SERVICE_ROLE_KEY — run this SQL manually in Supabase SQL Editor:\n");
  console.log(readFileSync(resolve(root, "supabase/migrations/002_clean_assessment_data.sql"), "utf8"));
  process.exit(0);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { error: e1 } = await supabase.from("user_answers").delete().neq("id", "00000000-0000-0000-0000-000000000000");
const { error: e2 } = await supabase.from("sessions_history").delete().neq("id", "00000000-0000-0000-0000-000000000000");

if (e1 || e2) {
  console.error("Cleanup failed:", e1?.message || e2?.message);
  process.exit(1);
}

console.log("Deleted all rows from user_answers and sessions_history.");
