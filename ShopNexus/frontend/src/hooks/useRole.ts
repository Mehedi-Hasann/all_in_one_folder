import { useAuth } from "@/providers/AuthProvider";
import { Role } from "@/types";

export function useRole() {
  const { user, loading } = useAuth();

  return {
    user,
    loading,
    role: user?.role ?? null,
    isAdmin: user?.role === "ADMIN",
    isCustomer: user?.role === "CUSTOMER",
    isAuthenticated: Boolean(user),
    hasRole: (role: Role) => user?.role === role,
  };
}
