import { supabaseAdmin } from '../../utils/supabase-admin';
export async function POST(request:Request) {
    const { data: { user } } = await supabaseAdmin.auth.getUser(request.headers.get('authorization')?.replace('Bearer ', ''));
    const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user?.id)
    .single();
    if (profile?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const {id} = await request.json();
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) {
        return Response.json({message :error.message},{status:400});
    }
    return Response.json({ ok: true });}