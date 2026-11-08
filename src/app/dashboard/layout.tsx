import { requireRole } from "@/lib/auth";
import SiteHeader from "@/components/SiteHeader";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const profile = await requireRole("client");

  return (
    <>
      <SiteHeader userName={profile.full_name} />
      <main className="container">{children}</main>
    </>
  );
}
