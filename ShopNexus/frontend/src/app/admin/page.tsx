"use client";

import { useEffect, useState } from "react";
import { Package, ShoppingCart, Users } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { getAdminOverview } from "@/lib/api/admin";
import { AdminOverview } from "@/types";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminOverview()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  const cards = [
    {
      label: "Total Users",
      value: stats?.users.total ?? 0,
      sub: `${stats?.users.customers ?? 0} customers`,
      icon: Users,
    },
    {
      label: "Active Products",
      value: stats?.products.active ?? 0,
      sub: "In catalog",
      icon: Package,
    },
    {
      label: "Total Orders",
      value: stats?.orders.total ?? 0,
      sub: "All time",
      icon: ShoppingCart,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900">Dashboard</h1>
      <p className="mt-1 text-zinc-600">Overview of your store performance</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, sub, icon: Icon }) => (
          <Card key={label}>
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-zinc-500">{label}</p>
                  <p className="mt-1 text-3xl font-bold text-zinc-900">{value}</p>
                  <p className="mt-1 text-xs text-zinc-500">{sub}</p>
                </div>
                <div className="rounded-lg bg-zinc-100 p-3">
                  <Icon className="h-5 w-5 text-zinc-700" />
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
