import { requireRole } from "@/lib/auth";
import SiteHeader from "@/components/SiteHeader";
import AdminTabs from "./AdminTabs";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const profile = await requireRole("admin");

  return (
    <>
      <SiteHeader userName={profile.full_name} />
      <main className="container">
        <AdminTabs />
        {children}
      </main>
    </>
  );
}
