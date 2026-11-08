import Link from "next/link";
import NewClientForm from "./NewClientForm";

export default function NewClientPage() {
  return (
    <>
      <p>
        <Link href="/admin/clients">← Zpět na klienty</Link>
      </p>
      <h1>Nový klient</h1>
      <div className="panel form-panel">
        <NewClientForm />
      </div>
    </>
  );
}
