import { createStripeClient } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

// Stripe calls this URL after a client pays on the Stripe payment page.
// Locally the calls are forwarded by the Stripe CLI (see README).
export async function POST(request: Request) {
  const stripe = createStripeClient();

  // The signature is checked against the exact raw body, so it must be read as text
  const body = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";

  let event;
  try {
    // Throws when the request did not come from Stripe
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const paymentId = session.metadata?.payment_id;

    if (session.payment_status === "paid" && paymentId) {
      // Nobody is logged in here (the request comes from Stripe), so the service-role client is used.
      // Only unpaid payments are updated, so if Stripe sends the same event twice, nothing changes.
      const supabase = createSupabaseAdminClient();
      const { error } = await supabase
        .from("payments")
        .update({ status: "paid", paid_at: new Date().toISOString() })
        .eq("id", paymentId)
        .eq("status", "unpaid");

      if (error) {
        // Stripe retries the webhook when it gets an error response
        return new Response("Database update failed", { status: 500 });
      }
    }
  }

  return new Response("OK");
}
