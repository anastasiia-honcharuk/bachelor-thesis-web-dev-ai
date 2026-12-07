"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PaymentStatus } from "@/lib/payments";

export type GeneratePaymentsState = {
  error: string | null;
  // Summary shown after a successful run
  result: { createdCount: number; alreadyExistedCount: number; zeroFeeCount: number } | null;
};

// Creates one payment for the chosen month for every client who is active right now,
// using each client's own monthly fee. Clients who already have a payment for that month
// and clients with a 0 Kč fee are skipped.
export async function generatePayments(
  _previousState: GeneratePaymentsState,
  formData: FormData,
): Promise<GeneratePaymentsState> {
  await requireRole("admin");

  const month = String(formData.get("month") ?? ""); // "YYYY-MM"
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return { error: "Vyberte měsíc.", result: null };
  }
  const period = `${month}-01`;

  const supabase = await createSupabaseServerClient();
  const { data: activeClients, error: clientsError } = await supabase
    .from("profiles")
    .select("id, monthly_fee")
    .eq("role", "client")
    .eq("is_active", true);

  if (clientsError) {
    return { error: "Platby se nepodařilo vygenerovat. Zkuste to prosím znovu.", result: null };
  }

  const clientsWithFee = activeClients.filter((client) => client.monthly_fee > 0);
  const zeroFeeCount = activeClients.length - clientsWithFee.length;

  let createdCount = 0;
  if (clientsWithFee.length > 0) {
    const newPayments = clientsWithFee.map((client) => ({
      client_id: client.id,
      period,
      amount: client.monthly_fee,
    }));

    // "ignoreDuplicates" skips clients who already have a payment for this month
    // (unique client_id + period); only the newly created rows are returned.
    const { data: created, error: insertError } = await supabase
      .from("payments")
      .upsert(newPayments, { onConflict: "client_id,period", ignoreDuplicates: true })
      .select("id");

    if (insertError) {
      return { error: "Platby se nepodařilo vygenerovat. Zkuste to prosím znovu.", result: null };
    }
    createdCount = created.length;
  }

  revalidatePath("/admin/payments");
  return {
    error: null,
    result: {
      createdCount,
      alreadyExistedCount: clientsWithFee.length - createdCount,
      zeroFeeCount,
    },
  };
}

// What the coach typed into the edit form
export type PaymentFormValues = {
  amount: string;
  status: PaymentStatus;
};

export type PaymentFormState = {
  error: string | null;
  // Sent back with an error, so the form can be refilled instead of being cleared
  values: PaymentFormValues | null;
};

export async function updatePayment(
  paymentId: string,
  _previousState: PaymentFormState,
  formData: FormData,
): Promise<PaymentFormState> {
  await requireRole("admin");

  const values: PaymentFormValues = {
    amount: String(formData.get("amount") ?? ""),
    status: formData.get("status") === "paid" ? "paid" : "unpaid",
  };

  const amount = Number(values.amount);
  if (values.amount === "" || !Number.isInteger(amount) || amount < 0) {
    return { error: "Částka musí být celé nezáporné číslo.", values };
  }

  const supabase = await createSupabaseServerClient();

  // Keep the original payment date when a paid payment is saved again (e.g. only the amount changed)
  const { data: currentPayment } = await supabase
    .from("payments")
    .select("status, paid_at")
    .eq("id", paymentId)
    .single();

  if (!currentPayment) {
    return { error: "Platba nebyla nalezena.", values };
  }

  let paidAt: string | null = null;
  if (values.status === "paid") {
    paidAt = currentPayment.status === "paid" ? currentPayment.paid_at : new Date().toISOString();
  }

  const { error } = await supabase
    .from("payments")
    .update({ amount, status: values.status, paid_at: paidAt })
    .eq("id", paymentId);

  if (error) {
    return { error: "Změny se nepodařilo uložit. Zkuste to prosím znovu.", values };
  }

  revalidatePath("/admin/payments");
  redirect("/admin/payments");
}

export async function deletePayment(paymentId: string) {
  await requireRole("admin");

  const supabase = await createSupabaseServerClient();
  await supabase.from("payments").delete().eq("id", paymentId);

  revalidatePath("/admin/payments");
  redirect("/admin/payments");
}
