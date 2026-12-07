"use client";

import { useActionState } from "react";
import type { Profile } from "@/lib/auth";
import { updateClientProfile, type ClientFormState } from "../actions";

const initialState: ClientFormState = { error: null, values: null };

type EditClientFormProps = {
  client: Omit<Profile, "role">;
};

export default function EditClientForm({ client }: EditClientFormProps) {
  const updateThisClient = updateClientProfile.bind(null, client.id);
  const [state, formAction, isPending] = useActionState(updateThisClient, initialState);

  // After an error, refill the form with what was typed; otherwise show the saved data
  const values = state.values ?? {
    full_name: client.full_name,
    email: client.email,
    monthly_fee: String(client.monthly_fee),
    plan_url: client.plan_url ?? "",
    is_active: client.is_active,
  };

  return (
    <form action={formAction} className="form">
      <label className="field">
        <span>Jméno a příjmení</span>
        <input type="text" name="full_name" required defaultValue={values.full_name} />
      </label>

      <div className="field">
        <span>E-mail (nelze změnit)</span>
        <p>{client.email}</p>
      </div>

      <label className="field">
        <span>Měsíční poplatek (Kč)</span>
        <input
          type="number"
          name="monthly_fee"
          required
          min={0}
          step={1}
          defaultValue={values.monthly_fee}
        />
      </label>

      <label className="field">
        <span>Odkaz na tréninkový plán (Google Sheet, nepovinné)</span>
        <input
          type="url"
          name="plan_url"
          placeholder="https://docs.google.com/spreadsheets/…"
          defaultValue={values.plan_url}
        />
      </label>

      <label className="field-checkbox">
        <input type="checkbox" name="is_active" defaultChecked={values.is_active} />
        <span>Aktivní klient (generují se mu platby)</span>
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
