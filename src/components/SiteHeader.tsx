import { signOut } from "@/app/login/actions";

type SiteHeaderProps = {
  userName: string;
};

// Top bar shared by the admin panel and the client dashboard
export default function SiteHeader({ userName }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <span className="site-title">Trenérský portál</span>

        <div className="site-header-user">
          <span className="muted">{userName}</span>
          <form action={signOut}>
            <button type="submit" className="button button-secondary">
              Odhlásit se
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
