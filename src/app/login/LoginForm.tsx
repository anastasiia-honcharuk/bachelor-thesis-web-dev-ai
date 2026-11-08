"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "./actions";

const initialState: SignInState = { error: null, email: "" };

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="form">
      <label className="field">
        <span>E-mail</span>
        <input type="email" name="email" required autoComplete="email" defaultValue={state.email} />
      </label>

      <label className="field">
        <span>Heslo</span>
        <input type="password" name="password" required autoComplete="current-password" />
      </label>

      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}

      <button type="submit" className="button" disabled={isPending}>
        {isPending ? "Přihlašuji…" : "Přihlásit se"}
      </button>
    </form>
  );
}
