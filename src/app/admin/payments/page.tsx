import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentMonthInPrague } from "@/lib/dates";
import { formatCzk, formatMonth, formatTimestampDate } from "@/lib/format";
import { paymentStatusLabels, type PaymentStatus } from "@/lib/payments";
import GeneratePaymentsForm from "./GeneratePaymentsForm";

type PaymentRow = {
  id: string;
  period: string;
  amount: number;
  status: PaymentStatus;
  paid_at: string | null;
  client: { full_name: string };
};

export default async function PaymentsPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("payments")
    .select("id, period, amount, status, paid_at, client:profiles(full_name)")
    .order("period", { ascending: false }) // newest month first
    .order("client(full_name)") // within a month, alphabetically by client name
    // Without generated database types Supabase cannot know that "client" is a single row
    .overrideTypes<PaymentRow[], { merge: false }>();

  const payments = data ?? [];

  return (
    <>
      <h1>Platby</h1>

      <div className="panel form-panel">
        <h2>Generování plateb</h2>
        <GeneratePaymentsForm currentMonth={getCurrentMonthInPrague()} />
      </div>

      {payments.length === 0 ? (
        <p className="muted">Zatím nejsou žádné platby.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Období</th>
              <th>Klient</th>
              <th>Částka</th>
              <th>Stav</th>
              <th>Zaplaceno dne</th>
              <th>
                <span className="visually-hidden">Akce</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id}>
                <td data-label="Období">{formatMonth(payment.period)}</td>
                <td data-label="Klient">{payment.client.full_name}</td>
                <td data-label="Částka">{formatCzk(payment.amount)}</td>
                <td data-label="Stav">
                  <span
                    className={payment.status === "paid" ? "badge badge-success" : "badge badge-warning"}
                  >
                    {paymentStatusLabels[payment.status]}
                  </span>
                </td>
                <td data-label="Zaplaceno dne">
                  {payment.paid_at ? formatTimestampDate(payment.paid_at) : "—"}
                </td>
                <td>
                  <Link href={`/admin/payments/${payment.id}`}>Upravit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
