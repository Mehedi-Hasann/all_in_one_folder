"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { OrderBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { getErrorMessage } from "@/lib/api/client";
import { getOrder } from "@/lib/api/orders";
import { createCheckout } from "@/lib/api/payments";
import { formatPrice } from "@/lib/utils";
import { Order } from "@/types";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    getOrder(id)
      .then(setOrder)
      .catch(() => toast.error("Order not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePay = async () => {
    if (!order) return;
    setPaying(true);
    try {
      const session = await createCheckout(order.id);
      window.location.href = session.checkoutUrl;
    } catch (error) {
      toast.error(getErrorMessage(error));
      setPaying(false);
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

  return (
    <div>
      <Link
        href="/account/orders"
        className="text-sm text-orange-600 hover:underline"
      >
        ← Back to orders
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            Order #{order.id.slice(0, 8).toUpperCase()}
          </h1>
          <p className="text-sm text-zinc-500">
            Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <OrderBadge status={order.status} />
          {order.status === "PENDING" && (
            <Button variant="secondary" loading={paying} onClick={handlePay}>
              Pay with Stripe
            </Button>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="font-semibold">Items</h2>
          </CardHeader>
          <CardBody className="divide-y divide-zinc-100 p-0">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4 px-6 py-4">
                {item.product?.imageUrl && (
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-zinc-200">
                    <Image
                      src={item.product.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-medium text-zinc-900">{item.name}</p>
                  <p className="text-sm text-zinc-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-semibold">Summary</h2>
          </CardHeader>
          <CardBody className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-600">Subtotal</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            <div className="flex justify-between border-t border-zinc-100 pt-3 font-semibold">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            <div className="border-t border-zinc-100 pt-3">
              <p className="font-medium text-zinc-900">Shipping to</p>
              <p className="mt-1 text-zinc-600">
                {order.shippingName}
                <br />
                {order.shippingAddress}
                <br />
                {order.shippingCity}, {order.shippingZip}
                <br />
                {order.shippingCountry}
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
