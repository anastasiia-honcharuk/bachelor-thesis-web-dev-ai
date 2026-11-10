"use client";

import { useActionState } from "react";
import { paymentStatusLabels, type PaymentStatus } from "@/lib/payments";
import { updatePayment, type PaymentFormState } from "../actions";

const initialState: PaymentFormState = { error: null, values: null };

type EditPaymentFormProps = {
  payment: { id: string; amount: number; status: PaymentStatus };
};

export default function EditPaymentForm({ payment }: EditPaymentFormProps) {
  const updateThisPayment = updatePayment.bind(null, payment.id);
  const [state, formAction, isPending] = useActionState(updateThisPayment, initialState);

  // After an error, refill the form with what was typed; otherwise show the saved data
  const values = state.values ?? { amount: String(payment.amount), status: payment.status };

  return (
    <form action={formAction} className="form">
      <label className="field">
        <span>Částka (Kč)</span>
        <input type="number" name="amount" required min={0} step={1} defaultValue={values.amount} />
      </label>

      <label className="field">
        <span>Stav</span>
        <select name="status" defaultValue={values.status}>
          <option value="unpaid">{paymentStatusLabels.unpaid}</option>
          <option value="paid">{paymentStatusLabels.paid}</option>
        </select>
      </label>

      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}

      <button type="submit" className="button" disabled={isPending}>
        {isPending ? "Ukládám…" : "Uložit změny"}
      </button>
    </form>
  );
}
