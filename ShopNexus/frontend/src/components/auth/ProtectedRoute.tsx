"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/Spinner";
import { useRole } from "@/hooks/useRole";
import { Role } from "@/types";

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: Role[];
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  roles,
  redirectTo = "/login",
}: ProtectedRouteProps) {
  const { user, loading, role } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(`${redirectTo}?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (roles && role && !roles.includes(role)) {
      router.replace("/");
    }
  }, [user, loading, role, roles, router, redirectTo]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!user) return null;

  if (roles && role && !roles.includes(role)) return null;

  return <>{children}</>;
}
