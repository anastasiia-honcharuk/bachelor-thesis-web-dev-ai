"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// The "Platby" (payments) tab is added in the step that creates that page.
const tabs = [
  { href: "/admin/clients", label: "Klienti" },
  { href: "/admin/competitions", label: "Závody" },
];

export default function AdminTabs() {
  const pathname = usePathname();

  return (
    <nav className="tabs" aria-label="Sekce administrace">
      {tabs.map((tab) => {
        const isActive = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={isActive ? "tab tab-active" : "tab"}
            aria-current={isActive ? "page" : undefined}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
