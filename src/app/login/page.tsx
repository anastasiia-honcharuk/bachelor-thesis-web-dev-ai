import { redirect } from "next/navigation";
import { getCurrentProfile, homePathForRole } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  // Already logged in → go straight to the right home page
  const profile = await getCurrentProfile();
  if (profile) {
    redirect(homePathForRole(profile.role));
  }

  return (
    <main className="login-page">
      <div className="panel login-panel">
        <h1>Trenérský portál</h1>
        <p className="muted">Přihlaste se e-mailem a heslem, které vám přidělil trenér.</p>
        <LoginForm />
      </div>
    </main>
  );
}
