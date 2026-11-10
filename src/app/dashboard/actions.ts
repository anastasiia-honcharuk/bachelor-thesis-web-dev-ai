"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { lifts, type Lift } from "@/lib/personalRecords";

// What the client typed into one lift's form
export type PersonalRecordFormValues = {
  weight_kg: string;
  rpe: string;
};

export type PersonalRecordFormState = {
  error: string | null;
  saved: boolean;
  // Sent back with an error, so the form can be refilled instead of being cleared
  values: PersonalRecordFormValues | null;
};

// 102.5 → true, 102.3 → false
function isMultipleOfHalf(value: number): boolean {
  return Number.isInteger(value * 2);
}

// Saves the logged-in client's current PR for one lift, replacing the previous value
export async function savePersonalRecord(
  lift: Lift,
  _previousState: PersonalRecordFormState,
  formData: FormData,
): Promise<PersonalRecordFormState> {
  const profile = await requireRole("client");

  const values: PersonalRecordFormValues = {
    weight_kg: String(formData.get("weight_kg") ?? ""),
    rpe: String(formData.get("rpe") ?? ""),
  };

  // The lift is bound in the browser, so it has to be checked like any other input
  if (!lifts.includes(lift)) {
    return { error: "Neznámý cvik.", saved: false, values };
  }

  const weightKg = Number(values.weight_kg);
  // 20 kg is the empty barbell, so nothing lighter makes sense
  if (values.weight_kg === "" || !(weightKg >= 20 && weightKg < 1000) || !isMultipleOfHalf(weightKg)) {
    return { error: "Váha musí být alespoň 20 kg, po 0,5 kg.", saved: false, values };
  }

  const rpe = Number(values.rpe);
  if (values.rpe === "" || !(rpe >= 6 && rpe <= 10) || !isMultipleOfHalf(rpe)) {
    return { error: "RPE musí být mezi 6 a 10 po 0,5.", saved: false, values };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("personal_records").upsert(
    {
      client_id: profile.id,
      lift,
      weight_kg: weightKg,
      rpe,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "client_id,lift" },
  );

  if (error) {
    return { error: "Rekord se nepodařilo uložit. Zkuste to prosím znovu.", saved: false, values };
  }

  revalidatePath("/dashboard");
  return { error: null, saved: true, values };
}
