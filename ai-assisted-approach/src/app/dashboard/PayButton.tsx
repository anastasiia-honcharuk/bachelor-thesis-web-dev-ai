"use client";

import { useActionState } from "react";
import { startCheckout, type StartCheckoutState } from "./actions";

const initialState: StartCheckoutState = { error: null };

type PayButtonProps = {
  paymentId: string;
};

export default function PayButton({ paymentId }: PayButtonProps) {
  const startCheckoutForThisPayment = startCheckout.bind(null, paymentId);
  const [state, formAction, isPending] = useActionState(startCheckoutForThisPayment, initialState);

  return (
    <form action={formAction}>
      <button type="submit" className="button" disabled={isPending}>
        {isPending ? "Přesměrovávám…" : "Zaplatit"}
      </button>

      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
