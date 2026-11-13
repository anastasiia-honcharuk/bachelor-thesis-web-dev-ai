"use client";

import { useActionState } from "react";
import { liftLabels, type Lift, type PersonalRecord } from "@/lib/personalRecords";
import { savePersonalRecord, type PersonalRecordFormState } from "./actions";

const initialState: PersonalRecordFormState = { error: null, saved: false, values: null };

type PersonalRecordFormProps = {
  lift: Lift;
  record: PersonalRecord | null; // null when the client has not entered this lift yet
};

export default function PersonalRecordForm({ lift, record }: PersonalRecordFormProps) {
  const saveThisLift = savePersonalRecord.bind(null, lift);
  const [state, formAction, isPending] = useActionState(saveThisLift, initialState);

  // After saving, refill the form with what was typed; otherwise show the saved record
  const values = state.values ?? {
    weight_kg: record ? String(record.weight_kg) : "",
    rpe: record ? String(record.rpe) : "",
  };

  return (
    <form action={formAction} className="form personal-record">
      {/* Lift name, weight, RPE and button on one line */}
      <div className="inline-form-row">
        <h3>{liftLabels[lift]}</h3>

        <label className="field">
          <span>Váha (kg)</span>
          <input
            type="number"
            name="weight_kg"
            required
            min={20}
            max={999.5}
            step={0.5}
            defaultValue={values.weight_kg}
          />
        </label>

        <label className="field">
          <span>RPE</span>
          <input type="number" name="rpe" required min={6} max={10} step={0.5} defaultValue={values.rpe} />
        </label>

        <button type="submit" className="button" disabled={isPending}>
          {isPending ? "Ukládám…" : "Uložit"}
        </button>
      </div>

      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}

      {state.saved && (
        <p className="form-success" role="status">
          Uloženo.
        </p>
      )}
    </form>
  );
}
