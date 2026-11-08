import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import EditCompetitionForm from "./EditCompetitionForm";
import DeleteCompetitionButton from "./DeleteCompetitionButton";

export default async function EditCompetitionPage({
  params,
}: PageProps<"/admin/competitions/[id]">) {
  const { id } = await params;

  const supabase = await createSupabaseServerClient();
  const { data: competition } = await supabase
    .from("competitions")
    .select("id, name, location, date")
    .eq("id", id)
    .single();

  if (!competition) {
    notFound();
  }

  return (
    <>
      <p>
        <Link href="/admin/competitions">← Zpět na závody</Link>
      </p>
      <h1>{competition.name}</h1>

      <div className="panel form-panel">
        <EditCompetitionForm competition={competition} />
      </div>

      <div className="panel form-panel danger-zone">
        <h2>Smazat závod</h2>
        <p className="muted">Závod zmizí z přehledu všech klientů. Tuto akci nelze vrátit.</p>
        <DeleteCompetitionButton competitionId={competition.id} competitionName={competition.name} />
      </div>
    </>
  );
}
