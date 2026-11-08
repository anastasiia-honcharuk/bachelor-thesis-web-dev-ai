"use client";

import { useActionState } from "react";
import type { Competition } from "../page";
import { updateCompetition, type CompetitionFormState } from "../actions";

const initialState: CompetitionFormState = { error: null, values: null };

type EditCompetitionFormProps = {
  competition: Competition;
};

export default function EditCompetitionForm({ competition }: EditCompetitionFormProps) {
  const updateThisCompetition = updateCompetition.bind(null, competition.id);
  const [state, formAction, isPending] = useActionState(updateThisCompetition, initialState);

  // After an error, refill the form with what was typed; otherwise show the saved data
  const values = state.values ?? {
    name: competition.name,
    location: competition.location ?? "",
    date: competition.date,
  };

  return (
    <form action={formAction} className="form">
      <label className="field">
        <span>Název závodu</span>
        <input type="text" name="name" required defaultValue={values.name} />
      </label>

      <label className="field">
        <span>Místo konání (nepovinné)</span>
        <input type="text" name="location" defaultValue={values.location} />
      </label>

      <label className="field">
        <span>Datum</span>
        <input type="date" name="date" required defaultValue={values.date} />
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
