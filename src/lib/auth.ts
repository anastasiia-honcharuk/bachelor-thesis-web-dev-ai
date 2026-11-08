import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Role = "admin" | "client";

export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  email: string;
  monthly_fee: number;
  is_active: boolean;
  plan_url: string | null;
};

// Returns the profile of the logged-in user, or null when nobody is logged in
// (or the login has no profile row yet).
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, full_name, email, monthly_fee, is_active, plan_url")
    .eq("id", userId)
    .single();

  return profile;
}

export function homePathForRole(role: Role): string {
  return role === "admin" ? "/admin" : "/dashboard";
}

// Use at the top of a protected layout: sends the user to /login or to their own home page
// when they are not allowed to see it.
export async function requireRole(role: Role): Promise<Profile> {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/login");
  }
  if (profile.role !== role) {
    redirect(homePathForRole(profile.role));
  }

  return profile;
}
