import Link from "next/link";
import NewCompetitionForm from "./NewCompetitionForm";

export default function NewCompetitionPage() {
  return (
    <>
      <p>
        <Link href="/admin/competitions">← Zpět na závody</Link>
      </p>
      <h1>Nový závod</h1>
      <div className="panel form-panel">
        <NewCompetitionForm />
      </div>
    </>
  );
}
