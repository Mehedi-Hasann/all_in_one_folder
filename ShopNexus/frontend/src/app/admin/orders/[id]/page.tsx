"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { OrderBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { getErrorMessage } from "@/lib/api/client";
import { getOrder, updateOrderStatus } from "@/lib/api/orders";
import { formatPrice } from "@/lib/utils";
import { Order, OrderStatus } from "@/types";

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus[]>> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
};

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState<OrderStatus | "">("");
  const [updating, setUpdating] = useState(false);

  const load = () => {
    getOrder(id)
      .then(setOrder)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleStatusUpdate = async () => {
    if (!newStatus || !order) return;
    setUpdating(true);
    try {
      const updated = await updateOrderStatus(order.id, newStatus);
      setOrder(updated);
      setNewStatus("");
      toast.success(`Order status updated to ${newStatus}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (!order) {
    return <p className="text-zinc-500">Order not found.</p>;
  }

  const allowedNext = NEXT_STATUS[order.status] ?? [];

  return (
    <div>
      <Link href="/admin/orders" className="text-sm text-orange-600 hover:underline">
        ← Back to orders
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            Order #{order.id.slice(0, 8).toUpperCase()}
          </h1>
          <p className="text-sm text-zinc-500">
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderBadge status={order.status} />
      </div>

      {allowedNext.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <h2 className="font-semibold">Update Status</h2>
          </CardHeader>
          <CardBody className="flex flex-wrap items-end gap-3">
            <div className="flex-1">
              <Select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                className="max-w-xs"
              >
                <option value="">Select new status</option>
                {allowedNext.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>
            <Button
              onClick={handleStatusUpdate}
              disabled={!newStatus}
              loading={updating}
            >
              Update Status
            </Button>
          </CardBody>
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="font-semibold">Items</h2>
          </CardHeader>
          <CardBody className="divide-y divide-zinc-100 p-0">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between px-6 py-3 text-sm">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-medium">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between px-6 py-3 font-semibold">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-semibold">Shipping</h2>
          </CardHeader>
          <CardBody className="text-sm text-zinc-600">
            <p className="font-medium text-zinc-900">{order.shippingName}</p>
            <p className="mt-2">{order.shippingEmail}</p>
            <p>{order.shippingPhone}</p>
            <p className="mt-2">
              {order.shippingAddress}
              <br />
              {order.shippingCity}, {order.shippingZip}
              <br />
              {order.shippingCountry}
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
