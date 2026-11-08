"use client";

import type { FormEvent } from "react";
import { deleteCompetition } from "../actions";

type DeleteCompetitionButtonProps = {
  competitionId: string;
  competitionName: string;
};

export default function DeleteCompetitionButton({
  competitionId,
  competitionName,
}: DeleteCompetitionButtonProps) {
  const deleteThisCompetition = deleteCompetition.bind(null, competitionId);

  function confirmBeforeDelete(event: FormEvent<HTMLFormElement>) {
    const confirmed = window.confirm(`Opravdu chcete smazat závod ${competitionName}?`);
    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <form action={deleteThisCompetition} onSubmit={confirmBeforeDelete}>
      <button type="submit" className="button">
        Smazat závod
      </button>
    </form>
  );
}
