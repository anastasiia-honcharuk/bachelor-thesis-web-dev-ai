import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTodayInPrague } from "@/lib/dates";
import { formatDate } from "@/lib/format";

export type Competition = {
  id: string;
  name: string;
  location: string | null;
  date: string;
};

export default async function CompetitionsPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("competitions")
    .select("id, name, location, date")
    .gte("date", getTodayInPrague()) // past competitions stay in the database but are not shown
    .order("date");

  const competitions: Competition[] = data ?? [];

  return (
    <>
      <div className="page-heading">
        <h1>Závody</h1>
        <Link href="/admin/competitions/new" className="button">
          Přidat závod
        </Link>
      </div>

      {competitions.length === 0 ? (
        <p className="muted">Nejsou naplánované žádné nadcházející závody.</p>
      ) : (
        <table className="table table-compact admin-competitions-table">
          <thead>
            <tr>
              <th>Datum</th>
              <th>Název</th>
              <th>Místo</th>
              <th>
                <span className="visually-hidden">Akce</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {competitions.map((competition) => (
              <tr key={competition.id}>
                <td className="cell-date">{formatDate(competition.date)}</td>
                <td className="cell-name">{competition.name}</td>
                <td className="cell-location">{competition.location ?? "—"}</td>
                <td className="cell-action">
                  <Link href={`/admin/competitions/${competition.id}`}>Upravit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
