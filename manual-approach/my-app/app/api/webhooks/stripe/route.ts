import type { Stripe } from "stripe";
import { stripe } from "../../../utils/stripe";
import { supabaseAdmin } from '../../../utils/supabase-admin';

export async function POST(request:Request) {
    let event: Stripe.Event;

    try {
    event = stripe.webhooks.constructEvent(
        await (await request.blob()).text(),
        request.headers.get("stripe-signature") as string,
        process.env.STRIPE_WEBHOOK_SECRET as string);
    } catch (error) {
        console.log(error);
        return Response.json({ message: 'Webhook Error' }, { status: 400 },);
    }

    if (event.type === 'checkout.session.completed') {
        const data = event.data.object as Stripe.Checkout.Session;
        console.log(`💰 CheckoutSession status: ${data.payment_status}`);
        if (data.payment_status === 'paid'){
            const {error} = await supabaseAdmin
            .from('payments')
            .update({
                status: 'paid',
                paid_at: new Date().toISOString()
            })
            .eq('id',data.client_reference_id);

            if (error) {
                console.log(error.message);
                return Response.json({ message: 'Database error' }, { status: 500 },);
            
            }
        }
    } 
    return Response.json({ ok: true });
    }
