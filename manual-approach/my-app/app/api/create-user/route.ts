import { supabaseAdmin } from '../../utils/supabase-admin';
export async function POST(request:Request) {
    const { data: { user } } = await supabaseAdmin.auth.getUser(request.headers.get('authorization')?.replace('Bearer ', ''));
    const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user?.id)
    .single();
    if (profile?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const {email, password, name, surname, monthly_fee, personal_plan_url} = await request.json();
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: email,
        password: password,
        user_metadata: { name: name, surname: surname },
        email_confirm: true
    });
    if (error) {
    return Response.json({ error: error.message }, { status: 400 });
    }
    const {error: profileError} = await supabaseAdmin
    .from('profiles')
    .update({
        'monthly_fee': Number(monthly_fee),
        'personal_plan_url': personal_plan_url
    })
    .eq('id',data.user.id);
    if (profileError) {
        return Response.json({ error: profileError.message }, { status: 500 });
    }
    return Response.json({ ok: true });
}