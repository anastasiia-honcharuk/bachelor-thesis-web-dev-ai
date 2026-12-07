"use client";

import { useActionState } from "react";
import { generatePayments, type GeneratePaymentsState } from "./actions";

const initialState: GeneratePaymentsState = { error: null, result: null };

type GeneratePaymentsFormProps = {
  currentMonth: string; // "YYYY-MM"
};

export default function GeneratePaymentsForm({ currentMonth }: GeneratePaymentsFormProps) {
  const [state, formAction, isPending] = useActionState(generatePayments, initialState);

  return (
    <form action={formAction} className="form">
      <p className="muted">
        Vytvoří platbu za vybraný měsíc všem aktivním klientům podle jejich měsíčního poplatku.
        Klienti, kteří už platbu za tento měsíc mají, se přeskočí.
      </p>

      <div className="inline-form-row">
        <label className="field">
          <span>Měsíc</span>
          <input type="month" name="month" required defaultValue={currentMonth} />
        </label>

        <button type="submit" className="button" disabled={isPending}>
          {isPending ? "Generuji…" : "Vygenerovat platby"}
        </button>
      </div>

      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}

      {state.result && (
        <div className="form-success" role="status">
          <p>Vytvořené platby: {state.result.createdCount}</p>
          {state.result.alreadyExistedCount > 0 && (
            <p>Přeskočeno, platba už existuje: {state.result.alreadyExistedCount}</p>
          )}
          {state.result.zeroFeeCount > 0 && (
            <p>Přeskočeno, měsíční poplatek 0 Kč: {state.result.zeroFeeCount}</p>
          )}
        </div>
      )}
    </form>
  );
}
