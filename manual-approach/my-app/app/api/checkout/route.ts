import { supabaseAdmin } from '../../utils/supabase-admin';
import moment from 'moment';
import { stripe } from "../../utils/stripe";

export async function POST(request:Request) {
    const { data: { user } } = await supabaseAdmin.auth.getUser(request.headers.get('authorization')?.replace('Bearer ', ''));
    if (!user) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
    }
    const {id, full_name} = await request.json();
    const {data, error} = await supabaseAdmin
    .from('payments')
    .select('*')
    .eq('id',id)
    .single()

    if (error) {
        return Response.json({ error: error.message }, { status: 400 });
    }

    const period = moment(data.period).format('MM-YYYY');
    const amount = data.amount;

    try {
        const session = await stripe.checkout.sessions.create({
        mode: "payment",
        client_reference_id: id,
        line_items: [{
            price_data: {
                product_data: {
                    name: 'Coaching',
                    description: `${period} (${full_name})`,
                },
                currency: 'czk',
                unit_amount: amount*100
            },
            quantity: 1
        },],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`
    });
    return Response.json({ ok: true, url: session.url, sessionId: session.id});
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Nastala chyba při platbě"}, { status: 500 });
    }
}