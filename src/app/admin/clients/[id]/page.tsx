import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import EditClientForm from "./EditClientForm";
import DeleteClientButton from "./DeleteClientButton";

export default async function EditClientPage({ params }: PageProps<"/admin/clients/[id]">) {
  const { id } = await params;

  const supabase = await createSupabaseServerClient();
  const { data: client } = await supabase
    .from("profiles")
    .select("id, full_name, email, monthly_fee, is_active, plan_url")
    .eq("id", id)
    .eq("role", "client")
    .single();

  if (!client) {
    notFound();
  }

  return (
    <>
      <p>
        <Link href="/admin/clients">← Zpět na klienty</Link>
      </p>
      <h1>{client.full_name}</h1>

      <div className="panel form-panel">
        <EditClientForm client={client} />
      </div>

      <div className="panel form-panel danger-zone">
        <h2>Smazat klienta</h2>
        <p className="muted">
          Smaže se přihlašovací účet klienta i všechna jeho data (osobní rekordy a platby). Tuto akci
          nelze vrátit. Pokud chcete historii zachovat, nastavte klienta jako neaktivního.
        </p>
        <DeleteClientButton clientId={client.id} clientName={client.full_name} />
      </div>
    </>
  );
}
