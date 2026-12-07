"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getTodayInPrague } from "@/lib/dates";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// What the coach typed into the form
export type CompetitionFormValues = {
  name: string;
  location: string;
  date: string;
};

export type CompetitionFormState = {
  error: string | null;
  // Sent back with an error, so the form can be refilled instead of being cleared
  values: CompetitionFormValues | null;
};

function readSubmittedValues(formData: FormData): CompetitionFormValues {
  return {
    name: String(formData.get("name") ?? "").trim(),
    location: String(formData.get("location") ?? "").trim(),
    date: String(formData.get("date") ?? ""),
  };
}

// Returns an error message (in Czech), or null when the values are fine
function validateCompetition(values: CompetitionFormValues): string | null {
  if (!values.name) {
    return "Vyplňte název závodu.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
    return "Vyplňte datum závodu.";
  }
  // Past competitions are hidden everywhere, so a past date would make it disappear right away
  if (values.date < getTodayInPrague()) {
    return "Datum závodu nemůže být v minulosti.";
  }
  return null;
}

// Form values → database row (an empty location is stored as null)
function toCompetitionRow(values: CompetitionFormValues) {
  return {
    name: values.name,
    location: values.location || null,
    date: values.date,
  };
}

export async function createCompetition(
  _previousState: CompetitionFormState,
  formData: FormData,
): Promise<CompetitionFormState> {
  await requireRole("admin");

  const values = readSubmittedValues(formData);
  const validationError = validateCompetition(values);
  if (validationError) {
    return { error: validationError, values };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("competitions").insert(toCompetitionRow(values));

  if (error) {
    return { error: "Závod se nepodařilo uložit. Zkuste to prosím znovu.", values };
  }

  revalidatePath("/admin/competitions");
  redirect("/admin/competitions");
}

export async function updateCompetition(
  competitionId: string,
  _previousState: CompetitionFormState,
  formData: FormData,
): Promise<CompetitionFormState> {
  await requireRole("admin");

  const values = readSubmittedValues(formData);
  const validationError = validateCompetition(values);
  if (validationError) {
    return { error: validationError, values };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("competitions")
    .update(toCompetitionRow(values))
    .eq("id", competitionId);

  if (error) {
    return { error: "Změny se nepodařilo uložit. Zkuste to prosím znovu.", values };
  }

  revalidatePath("/admin/competitions");
  redirect("/admin/competitions");
}

export async function deleteCompetition(competitionId: string) {
  await requireRole("admin");

  const supabase = await createSupabaseServerClient();
  await supabase.from("competitions").delete().eq("id", competitionId);

  revalidatePath("/admin/competitions");
  redirect("/admin/competitions");
}
