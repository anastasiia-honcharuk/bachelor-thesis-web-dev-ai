import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatMonth } from "@/lib/format";
import type { PaymentStatus } from "@/lib/payments";
import EditPaymentForm from "./EditPaymentForm";
import DeletePaymentButton from "./DeletePaymentButton";

type Payment = {
  id: string;
  period: string;
  amount: number;
  status: PaymentStatus;
  client: { full_name: string };
};

export default async function EditPaymentPage({ params }: PageProps<"/admin/payments/[id]">) {
  const { id } = await params;

  const supabase = await createSupabaseServerClient();
  const { data: payment } = await supabase
    .from("payments")
    .select("id, period, amount, status, client:profiles(full_name)")
    .eq("id", id)
    .single()
    // Without generated database types Supabase cannot know that "client" is a single row
    .overrideTypes<Payment, { merge: false }>();

  if (!payment) {
    notFound();
  }

  const clientName = payment.client.full_name;
  const month = formatMonth(payment.period);

  return (
    <>
      <p>
        <Link href="/admin/payments">← Zpět na platby</Link>
      </p>
      <h1>Platba</h1>

      <div className="panel form-panel">
        <dl className="details">
          <dt>Klient</dt>
          <dd>{clientName}</dd>
          <dt>Období</dt>
          <dd>{month}</dd>
        </dl>

        <EditPaymentForm payment={payment} />
      </div>

      <div className="panel form-panel danger-zone">
        <h2>Smazat platbu</h2>
        <p className="muted">
          Platba zmizí z přehledu trenéra i klienta. Tuto akci nelze vrátit. Platbu za tento měsíc
          pak lze klientovi znovu vygenerovat.
        </p>
        <DeletePaymentButton paymentId={payment.id} description={`${clientName}, ${month}`} />
      </div>
    </>
  );
}
