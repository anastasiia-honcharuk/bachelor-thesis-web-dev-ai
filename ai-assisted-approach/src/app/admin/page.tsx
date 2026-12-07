import { redirect } from "next/navigation";

// The admin panel opens on the Clients tab
export default function AdminPage() {
  redirect("/admin/clients");
}
