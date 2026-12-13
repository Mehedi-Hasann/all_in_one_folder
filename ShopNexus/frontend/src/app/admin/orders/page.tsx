"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { OrderBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { getAllOrders } from "@/lib/api/orders";
import { formatPrice } from "@/lib/utils";
import { Order, OrderStatus } from "@/types";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<OrderStatus | "">("");

  const load = () => {
    setLoading(true);
    getAllOrders({ limit: 50, status: status || undefined })
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Orders</h1>
          <p className="mt-1 text-zinc-600">Manage customer orders</p>
        </div>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus | "")}
          className="w-40"
        >
          <option value="">All statuses</option>
          {(["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as OrderStatus[]).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      ) : (
        <Card className="mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-zinc-600">Order</th>
                  <th className="px-4 py-3 text-left font-medium text-zinc-600">Customer</th>
                  <th className="px-4 py-3 text-left font-medium text-zinc-600">Total</th>
                  <th className="px-4 py-3 text-left font-medium text-zinc-600">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-zinc-600">Date</th>
                  <th className="px-4 py-3 text-right font-medium text-zinc-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3 font-medium">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {order.user?.name ?? order.shippingName}
                      <br />
                      <span className="text-xs">{order.shippingEmail}</span>
                    </td>
                    <td className="px-4 py-3">{formatPrice(order.total)}</td>
                    <td className="px-4 py-3">
                      <OrderBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/orders/${order.id}`}>
                        <Button size="sm" variant="outline">Manage</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <p className="py-12 text-center text-zinc-500">No orders found.</p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
