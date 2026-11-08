"use client";

import { useActionState } from "react";
import { createCompetition, type CompetitionFormState } from "../actions";

const initialState: CompetitionFormState = { error: null, values: null };

export default function NewCompetitionForm() {
  const [state, formAction, isPending] = useActionState(createCompetition, initialState);

  // After an error, refill the form with what was typed (empty on first load)
  const values = state.values;

  return (
    <form action={formAction} className="form">
      <label className="field">
        <span>Název závodu</span>
        <input type="text" name="name" required defaultValue={values?.name} />
      </label>

      <label className="field">
        <span>Místo konání (nepovinné)</span>
        <input type="text" name="location" defaultValue={values?.location} />
      </label>

      <label className="field">
        <span>Datum</span>
        <input type="date" name="date" required defaultValue={values?.date} />
      </label>

      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}

      <button type="submit" className="button" disabled={isPending}>
        {isPending ? "Ukládám…" : "Přidat závod"}
      </button>
    </form>
  );
}
