# Trenérský portál

Web portal for a powerlifting coach and his clients.
Stack: Next.js (App Router), TypeScript, plain CSS, Supabase, Stripe.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The implementation plan is followed step by step; setup instructions for Supabase and Stripe are added here as each step needs them.

## Setup

### 1. Environment variables

Copy `.env.local.example` to `.env.local` and fill in the values from the Supabase dashboard.

### 2. Database

Run the files in `supabase/migrations/` in order in the Supabase SQL editor.

### 3. Admin (coach) account

1. Supabase dashboard → Authentication → Users → **Add user** → **Create new user**.
   Enter the coach's email and password and tick **Auto Confirm User**.
2. In the SQL editor, give that user the admin role (replace the email and name):

```sql
insert into public.profiles (id, role, full_name, email)
select id, 'admin', 'Jméno Trenéra', email
from auth.users
where email = 'trener@example.com';
```

Clients are created later from the admin panel, so there is no registration.

### 4. Stripe payments (local, test mode)

1. Put the test-mode secret key (`sk_test_...`) into `STRIPE_SECRET_KEY` in `.env.local`
   (Stripe dashboard → Developers → API keys).
2. Install the Stripe CLI and log in once:

```bash
brew install stripe/stripe-cli/stripe
stripe login
```

3. In a second terminal, forward Stripe's webhooks to the app (keep it running while testing):

```bash
stripe listen --events checkout.session.completed --forward-to localhost:3000/api/stripe/webhook
```

4. It prints a signing secret (`whsec_...`). Put it into `STRIPE_WEBHOOK_SECRET` in `.env.local`
   and restart `npm run dev`.
5. Log in as a client and click **Zaplatit** on an unpaid payment. Pay with the test card
   `4242 4242 4242 4242`, any future expiry date and any CVC.
