import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatCzk } from "@/lib/format";
import type { Profile } from "@/lib/auth";

export default async function ClientsPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, monthly_fee, is_active, plan_url")
    .eq("role", "client")
    .order("full_name");

  const clients: Omit<Profile, "role">[] = data ?? [];

  return (
    <>
      <div className="page-heading">
        <h1>Klienti</h1>
        <Link href="/admin/clients/new" className="button">
          Přidat klienta
        </Link>
      </div>

      {clients.length === 0 ? (
        <p className="muted">Zatím nemáte žádné klienty.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Jméno</th>
              <th>E-mail</th>
              <th>Měsíční poplatek</th>
              <th>Stav</th>
              <th>Plán</th>
              <th>
                <span className="visually-hidden">Akce</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id}>
                <td data-label="Jméno">{client.full_name}</td>
                <td data-label="E-mail">{client.email}</td>
                <td data-label="Měsíční poplatek">{formatCzk(client.monthly_fee)}</td>
                <td data-label="Stav">
                  {client.is_active ? (
                    <span className="badge badge-success">Aktivní</span>
                  ) : (
                    <span className="badge">Neaktivní</span>
                  )}
                </td>
                <td data-label="Plán">{client.plan_url ? "Přiřazen" : "—"}</td>
                <td>
                  <Link href={`/admin/clients/${client.id}`}>Upravit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
