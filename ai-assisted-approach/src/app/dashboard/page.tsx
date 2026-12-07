import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { daysBetween, getTodayInPrague } from "@/lib/dates";
import { formatCzk, formatDate, formatDaysRemaining, formatMonth } from "@/lib/format";
import { paymentStatusLabels, type PaymentStatus } from "@/lib/payments";
import { lifts, type PersonalRecord } from "@/lib/personalRecords";
import PersonalRecordForm from "./PersonalRecordForm";
import PayButton from "./PayButton";

type UpcomingCompetition = {
  id: string;
  name: string;
  location: string | null;
  date: string;
};

type ClientPayment = {
  id: string;
  period: string;
  amount: number;
  status: PaymentStatus;
};

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const profile = await requireRole("client");

  // After paying, Stripe sends the client back to /dashboard?payment=<payment id>
  const { payment: returnedFromStripePaymentId } = await searchParams;
  const today = getTodayInPrague();

  const supabase = await createSupabaseServerClient();

  const { data: personalRecordsData } = await supabase
    .from("personal_records")
    .select("lift, weight_kg, rpe")
    .eq("client_id", profile.id);

  const { data: competitionsData } = await supabase
    .from("competitions")
    .select("id, name, location, date")
    .gte("date", today) // past competitions are not shown
    .order("date"); // nearest competition first

  const { data: paymentsData } = await supabase
    .from("payments")
    .select("id, period, amount, status")
    .eq("client_id", profile.id)
    .order("period", { ascending: false }); // newest month first

  const personalRecords: PersonalRecord[] = personalRecordsData ?? [];
  const upcomingCompetitions: UpcomingCompetition[] = competitionsData ?? [];
  const payments: ClientPayment[] = paymentsData ?? [];

  // The payment the client has just paid on Stripe (undefined on a normal visit)
  const justPaidPayment = payments.find((payment) => payment.id === returnedFromStripePaymentId);

  return (
    <>
      <h1>Můj přehled</h1>

      {/* On desktop: personal info on the left, PRs on the right. On phones: one below the other. */}
      <div className="dashboard-columns">
        <section className="panel">
          <h2>Osobní údaje</h2>
          <dl className="details">
            <dt>Jméno</dt>
            <dd>{profile.full_name}</dd>
            <dt>E-mail</dt>
            <dd>{profile.email}</dd>
            <dt>Měsíční poplatek</dt>
            <dd>{formatCzk(profile.monthly_fee)}</dd>
          </dl>

          {profile.plan_url ? (
            <a href={profile.plan_url} className="button" target="_blank" rel="noopener noreferrer">
              Otevřít tréninkový plán
            </a>
          ) : (
            <p className="muted">Tréninkový plán zatím nebyl přiřazen.</p>
          )}
        </section>

        <section className="panel">
          <h2>Osobní rekordy</h2>
          {lifts.map((lift) => (
            <PersonalRecordForm
              key={lift}
              lift={lift}
              record={personalRecords.find((record) => record.lift === lift) ?? null}
            />
          ))}
        </section>
      </div>

      <section className="panel dashboard-section">
        <h2>Nadcházející závody</h2>
        {upcomingCompetitions.length === 0 ? (
          <p className="muted">Nejsou naplánované žádné nadcházející závody.</p>
        ) : (
          <table className="table table-compact upcoming-competitions-table">
            <thead>
              <tr>
                <th>Datum</th>
                <th>Název</th>
                <th>Místo</th>
                <th>Zbývá</th>
              </tr>
            </thead>
            <tbody>
              {upcomingCompetitions.map((competition) => (
                <tr key={competition.id}>
                  <td className="cell-date">{formatDate(competition.date)}</td>
                  <td className="cell-name">{competition.name}</td>
                  <td className="cell-location">{competition.location ?? "—"}</td>
                  <td className="cell-countdown">{formatDaysRemaining(daysBetween(today, competition.date))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="panel dashboard-section">
        <h2>Platby</h2>

        {/* The webhook usually marks the payment as paid within seconds, but it can arrive after the client is back */}
        {justPaidPayment?.status === "unpaid" && (
          <p className="muted payment-message" role="status">
            Platba se zpracovává… Obnovte stránku za chvíli.
          </p>
        )}
        {justPaidPayment?.status === "paid" && (
          <p className="form-success payment-message" role="status">
            Děkujeme, platba proběhla úspěšně.
          </p>
        )}

        {payments.length === 0 ? (
          <p className="muted">Zatím nemáte žádné platby.</p>
        ) : (
          <table className="table table-compact client-payments-table">
            <thead>
              <tr>
                <th>Období</th>
                <th>Částka</th>
                <th>Stav</th>
                <th>
                  <span className="visually-hidden">Akce</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td className="cell-month">{formatMonth(payment.period)}</td>
                  <td className="cell-amount">{formatCzk(payment.amount)}</td>
                  <td className="cell-status">
                    <span
                      className={payment.status === "paid" ? "badge badge-success" : "badge badge-warning"}
                    >
                      {paymentStatusLabels[payment.status]}
                    </span>
                  </td>
                  <td className="cell-action">
                    {payment.status === "unpaid" && <PayButton paymentId={payment.id} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
