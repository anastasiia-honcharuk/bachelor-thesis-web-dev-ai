import "server-only";
import Stripe from "stripe";

// Stripe client with the secret key. Server only, never import it in a client component.
export function createStripeClient() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}
