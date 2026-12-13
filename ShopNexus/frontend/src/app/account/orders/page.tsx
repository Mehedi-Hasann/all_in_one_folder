"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { OrderBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { getErrorMessage } from "@/lib/api/client";
import { getMyOrders } from "@/lib/api/orders";
import { createCheckout } from "@/lib/api/payments";
import { formatPrice } from "@/lib/utils";
import { Order } from "@/types";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    getMyOrders()
      .then((res) => setOrders(res.data))
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  }, []);

  const handlePay = async (orderId: string) => {
    setPayingId(orderId);
    try {
      const session = await createCheckout(orderId);
      window.location.href = session.checkoutUrl;
    } catch (error) {
      toast.error(getErrorMessage(error));
      setPayingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900">My Orders</h1>
      <p className="mt-1 text-zinc-600">Track and manage your purchases</p>

      {orders.length === 0 ? (
        <Card className="mt-6">
          <CardBody className="py-12 text-center">
            <p className="text-zinc-500">No orders yet.</p>
            <Link href="/checkout" className="mt-4 inline-block">
              <Button variant="secondary">Place an order</Button>
            </Link>
          </CardBody>
        </Card>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardBody>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-zinc-500">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <p className="mt-1 font-medium text-zinc-900">
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="mt-1 text-sm text-zinc-600">
                      {order.items.length} item(s) · {formatPrice(order.total)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <OrderBadge status={order.status} />
                    {order.status === "PENDING" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={payingId === order.id}
                        onClick={() => handlePay(order.id)}
                      >
                        Pay Now
                      </Button>
                    )}
                    <Link href={`/account/orders/${order.id}`}>
                      <Button size="sm" variant="outline">
                        Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
