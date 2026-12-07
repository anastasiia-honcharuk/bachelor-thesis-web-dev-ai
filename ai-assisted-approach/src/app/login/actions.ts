"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { homePathForRole } from "@/lib/auth";

export type SignInState = {
  error: string | null;
  email: string;
};

export async function signIn(_previousState: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const message =
      error.code === "invalid_credentials"
        ? "Nesprávný e-mail nebo heslo."
        : "Přihlášení se nezdařilo. Zkuste to prosím znovu.";
    return { error: message, email };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (!profile) {
    await supabase.auth.signOut();
    return { error: "Tento účet nemá přiřazený profil. Kontaktujte trenéra.", email };
  }

  redirect(homePathForRole(profile.role));
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
