"use client";

import type { FormEvent } from "react";
import { deleteClientAccount } from "../actions";

type DeleteClientButtonProps = {
  clientId: string;
  clientName: string;
};

export default function DeleteClientButton({ clientId, clientName }: DeleteClientButtonProps) {
  const deleteThisClient = deleteClientAccount.bind(null, clientId);

  function confirmBeforeDelete(event: FormEvent<HTMLFormElement>) {
    const confirmed = window.confirm(`Opravdu chcete smazat klienta ${clientName}?`);
    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <form action={deleteThisClient} onSubmit={confirmBeforeDelete}>
      <button type="submit" className="button">
        Smazat klienta
      </button>
    </form>
  );
}
