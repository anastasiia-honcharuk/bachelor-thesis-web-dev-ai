"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createStripeClient } from "@/lib/stripe";
import { formatMonth } from "@/lib/format";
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

export type StartCheckoutState = {
  error: string | null;
};

// Sends the client to Stripe's payment page for one of their unpaid payments.
// The payment is marked as paid later by the Stripe webhook (app/api/stripe/webhook/route.ts),
// not here, because only the webhook knows that the money really arrived.
export async function startCheckout(paymentId: string): Promise<StartCheckoutState> {
  const profile = await requireRole("client");

  // The payment id comes from the browser, so check that it is this client's unpaid payment
  const supabase = await createSupabaseServerClient();
  const { data: payment } = await supabase
    .from("payments")
    .select("id, period, amount, status")
    .eq("id", paymentId)
    .eq("client_id", profile.id)
    .single();

  if (!payment) {
    return { error: "Platba nebyla nalezena." };
  }
  if (payment.status === "paid") {
    return { error: "Tato platba už je zaplacená." };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  let checkoutUrl: string | null = null;

  try {
    const stripe = createStripeClient();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: profile.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "czk",
            unit_amount: payment.amount * 100, // Stripe counts in haléře (1 Kč = 100)
            product_data: { name: `Trenérský poplatek – ${formatMonth(payment.period)}` },
          },
        },
      ],
      // The webhook reads this to know which payment to mark as paid
      metadata: { payment_id: payment.id },
      success_url: `${siteUrl}/dashboard?payment=${payment.id}`,
      cancel_url: `${siteUrl}/dashboard`,
    });
    checkoutUrl = session.url;
  } catch {
    return { error: "Platbu se nepodařilo zahájit. Zkuste to prosím znovu." };
  }

  if (!checkoutUrl) {
    return { error: "Platbu se nepodařilo zahájit. Zkuste to prosím znovu." };
  }

  // redirect() works by throwing, so it must stay outside the try/catch above
  redirect(checkoutUrl);
}
