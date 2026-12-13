"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RoleGate } from "@/components/auth/RoleGate";
import { cn } from "@/lib/utils";

const links = [
  { href: "/account", label: "Profile", roles: ["CUSTOMER", "ADMIN"] as const },
  { href: "/account/orders", label: "Orders", roles: ["CUSTOMER", "ADMIN"] as const },
  { href: "/checkout", label: "Checkout", roles: ["CUSTOMER"] as const },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {links.map((link) => (
        <RoleGate key={link.href} roles={[...link.roles]}>
          <Link
            href={link.href}
            className={cn(
              "block rounded-md px-3 py-2 text-sm font-medium transition-colors",
              pathname === link.href
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
            )}
          >
            {link.label}
          </Link>
        </RoleGate>
      ))}
    </nav>
  );
}
