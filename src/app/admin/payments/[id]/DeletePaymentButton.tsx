"use client";

import type { FormEvent } from "react";
import { deletePayment } from "../actions";

type DeletePaymentButtonProps = {
  paymentId: string;
  description: string; // e.g. "Jan Novák, listopad 2026"
};

export default function DeletePaymentButton({ paymentId, description }: DeletePaymentButtonProps) {
  const deleteThisPayment = deletePayment.bind(null, paymentId);

  function confirmBeforeDelete(event: FormEvent<HTMLFormElement>) {
    const confirmed = window.confirm(`Opravdu chcete smazat platbu (${description})?`);
    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <form action={deleteThisPayment} onSubmit={confirmBeforeDelete}>
      <button type="submit" className="button">
        Smazat platbu
      </button>
    </form>
  );
}
