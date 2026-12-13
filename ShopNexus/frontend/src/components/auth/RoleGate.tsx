"use client";

import { useRole } from "@/hooks/useRole";
import { Role } from "@/types";

interface RoleGateProps {
  roles: Role[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/** Conditionally render UI based on user role. */
export function RoleGate({ roles, children, fallback = null }: RoleGateProps) {
  const { role, loading } = useRole();

  if (loading) return null;
  if (!role || !roles.includes(role)) return <>{fallback}</>;

  return <>{children}</>;
}
