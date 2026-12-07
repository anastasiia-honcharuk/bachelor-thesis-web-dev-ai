"use client";

import { useActionState } from "react";
import { createClientAccount, type ClientFormState } from "../actions";

const initialState: ClientFormState = { error: null, values: null };

export default function NewClientForm() {
  const [state, formAction, isPending] = useActionState(createClientAccount, initialState);

  // After an error, refill the form with what was typed (empty on first load)
  const values = state.values;

  return (
    <form action={formAction} className="form">
      <label className="field">
        <span>Jméno a příjmení</span>
        <input type="text" name="full_name" required defaultValue={values?.full_name} />
      </label>

      <label className="field">
        <span>E-mail (slouží k přihlášení)</span>
        <input type="email" name="email" required autoComplete="off" defaultValue={values?.email} />
      </label>

      <label className="field">
        <span>Heslo (předejte ho klientovi)</span>
        <input type="text" name="password" required minLength={6} autoComplete="new-password" />
      </label>

      <label className="field">
        <span>Měsíční poplatek (Kč)</span>
        <input
          type="number"
          name="monthly_fee"
          required
          min={0}
          step={1}
          defaultValue={values?.monthly_fee ?? 0}
        />
      </label>

      <label className="field">
        <span>Odkaz na tréninkový plán (Google Sheet, nepovinné)</span>
        <input
          type="url"
          name="plan_url"
          placeholder="https://docs.google.com/spreadsheets/…"
          defaultValue={values?.plan_url}
        />
      </label>

      <label className="field-checkbox">
        <input type="checkbox" name="is_active" defaultChecked={values?.is_active ?? true} />
        <span>Aktivní klient (generují se mu platby)</span>
      </label>

      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}

      <button type="submit" className="button" disabled={isPending}>
        {isPending ? "Vytvářím…" : "Vytvořit klienta"}
      </button>
    </form>
  );
}
