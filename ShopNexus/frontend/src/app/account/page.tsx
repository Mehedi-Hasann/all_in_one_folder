"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RoleGate } from "@/components/auth/RoleGate";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Spinner } from "@/components/ui/Spinner";
import { getCustomerOverview } from "@/lib/api/customer";
import { useAuth } from "@/providers/AuthProvider";

export default function AccountPage() {
  const { user, loading, refreshUser } = useAuth();
  const [overview, setOverview] = useState<{
    cart: { itemCount: number };
    orders: { total: number };
  } | null>(null);

  useEffect(() => {
    if (user?.role === "CUSTOMER") {
      getCustomerOverview()
        .then((data) => setOverview(data))
        .catch(() => undefined);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900">My Profile</h1>
      <p className="mt-1 text-zinc-600">Manage your account information</p>

      <RoleGate roles={["CUSTOMER"]}>
        {overview && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Card>
              <CardBody>
                <p className="text-sm text-zinc-500">Cart items</p>
                <p className="text-2xl font-bold">{overview.cart.itemCount}</p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-zinc-500">Total orders</p>
                <p className="text-2xl font-bold">{overview.orders.total}</p>
              </CardBody>
            </Card>
          </div>
        )}
      </RoleGate>

      <Card className="mt-6">
        <CardHeader>
          <h2 className="font-semibold text-zinc-900">Account Details</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Name</Label>
              <Input value={user.name} disabled className="mt-1 bg-zinc-50" />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={user.email} disabled className="mt-1 bg-zinc-50" />
            </div>
            <div>
              <Label>Role</Label>
              <Input
                value={user.role}
                disabled
                className="mt-1 bg-zinc-50 capitalize"
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={user.phone ?? "—"}
                disabled
                className="mt-1 bg-zinc-50"
              />
            </div>
          </div>
          <p className="text-xs text-zinc-500">
            Member since {new Date(user.createdAt).toLocaleDateString()}
          </p>
          <Button
            variant="outline"
            onClick={() => {
              refreshUser();
              toast.success("Profile refreshed");
            }}
          >
            Refresh from API
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}
