"use client";

import Link from "next/link";
import { Search, ShoppingBag, User } from "lucide-react";
import { RoleGate } from "@/components/auth/RoleGate";
import { useAuth } from "@/providers/AuthProvider";
import { Button } from "@/components/ui/Button";

export function Header() {
  const { user, logout, loading } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="text-xl font-bold tracking-tight text-zinc-900">
          Shop<span className="text-orange-500">Nexus</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/products"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            All Products
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <Link
            href="/products"
            className="rounded-md p-2 text-zinc-600 hover:bg-zinc-100 md:hidden"
          >
            <Search className="h-5 w-5" />
          </Link>

          {!loading && user ? (
            <>
              <RoleGate roles={["ADMIN"]}>
                <Link href="/admin">
                  <Button variant="outline" size="sm">
                    Admin
                  </Button>
                </Link>
              </RoleGate>
              <RoleGate roles={["CUSTOMER", "ADMIN"]}>
                <Link
                  href="/account"
                  className="flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
                </Link>
              </RoleGate>
              <button
                onClick={() => logout()}
                className="text-sm text-zinc-500 hover:text-zinc-900"
              >
                Sign out
              </button>
            </>
          ) : !loading ? (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </>
          ) : null}

          <RoleGate roles={["CUSTOMER", "ADMIN"]}>
            <Link
              href="/account/orders"
              className="rounded-md p-2 text-zinc-600 hover:bg-zinc-100"
            >
              <ShoppingBag className="h-5 w-5" />
            </Link>
          </RoleGate>
        </div>
      </div>
    </header>
  );
}
