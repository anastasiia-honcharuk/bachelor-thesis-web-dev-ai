"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

// What the coach typed into the form (the password is intentionally not included)
export type ClientFormValues = {
  full_name: string;
  email: string;
  monthly_fee: string;
  plan_url: string;
  is_active: boolean;
};

export type ClientFormState = {
  error: string | null;
  // Sent back with an error, so the form can be refilled instead of being cleared
  values: ClientFormValues | null;
};

function readSubmittedValues(formData: FormData): ClientFormValues {
  return {
    full_name: String(formData.get("full_name") ?? ""),
    email: String(formData.get("email") ?? ""),
    monthly_fee: String(formData.get("monthly_fee") ?? ""),
    plan_url: String(formData.get("plan_url") ?? ""),
    is_active: formData.get("is_active") === "on",
  };
}

type ClientFields = {
  full_name: string;
  monthly_fee: number;
  is_active: boolean;
  plan_url: string | null;
};

// Reads and checks the fields shared by the "new client" and "edit client" forms.
// Returns an error message (in Czech) or the cleaned-up values.
function readClientFields(formData: FormData): { error: string } | { fields: ClientFields } {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const monthlyFee = Number(formData.get("monthly_fee"));
  const planUrl = String(formData.get("plan_url") ?? "").trim();

  if (!fullName) {
    return { error: "Vyplňte jméno klienta." };
  }
  if (!Number.isInteger(monthlyFee) || monthlyFee < 0) {
    return { error: "Měsíční poplatek musí být celé nezáporné číslo." };
  }
  if (planUrl && !planUrl.startsWith("https://")) {
    return { error: "Odkaz na plán musí začínat https://" };
  }

  return {
    fields: {
      full_name: fullName,
      monthly_fee: monthlyFee,
      is_active: formData.get("is_active") === "on",
      plan_url: planUrl || null,
    },
  };
}

export async function createClientAccount(
  _previousState: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  await requireRole("admin");

  const values = readSubmittedValues(formData);
  const email = values.email.trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email) {
    return { error: "Vyplňte e-mail.", values };
  }
  if (password.length < 6) {
    return { error: "Heslo musí mít alespoň 6 znaků.", values };
  }

  const result = readClientFields(formData);
  if ("error" in result) {
    return { error: result.error, values };
  }

  // 1. Create the login (only possible with the service-role key)
  const supabaseAdmin = createSupabaseAdminClient();
  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // the coach hands over the password personally, no confirmation email
  });

  if (createError) {
    if (createError.code === "email_exists") {
      return { error: "Klient s tímto e-mailem už existuje.", values };
    }
    if (createError.code === "weak_password") {
      return { error: "Heslo je příliš slabé. Zvolte delší nebo složitější heslo.", values };
    }
    return { error: "Klienta se nepodařilo vytvořit. Zkuste to prosím znovu.", values };
  }

  // 2. Create the profile row (as the logged-in admin, so it goes through RLS)
  const supabase = await createSupabaseServerClient();
  const { error: profileError } = await supabase.from("profiles").insert({
    id: created.user.id,
    role: "client",
    email,
    ...result.fields,
  });

  if (profileError) {
    // Do not leave a login without a profile behind
    await supabaseAdmin.auth.admin.deleteUser(created.user.id);
    return { error: "Klienta se nepodařilo vytvořit. Zkuste to prosím znovu.", values };
  }

  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}

export async function updateClientProfile(
  clientId: string,
  _previousState: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  await requireRole("admin");

  const values = readSubmittedValues(formData);
  const result = readClientFields(formData);
  if ("error" in result) {
    return { error: result.error, values };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update(result.fields)
    .eq("id", clientId)
    .eq("role", "client");

  if (error) {
    return { error: "Změny se nepodařilo uložit. Zkuste to prosím znovu.", values };
  }

  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}

export async function deleteClientAccount(clientId: string) {
  await requireRole("admin");

  // Make sure we only ever delete clients, never the admin account
  const supabase = await createSupabaseServerClient();
  const { data: client } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", clientId)
    .eq("role", "client")
    .single();

  if (client) {
    // Deleting the login also deletes the profile (and later PRs and payments) via "on delete cascade"
    const supabaseAdmin = createSupabaseAdminClient();
    await supabaseAdmin.auth.admin.deleteUser(client.id);
  }

  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}
