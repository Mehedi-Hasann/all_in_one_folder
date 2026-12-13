"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Spinner } from "@/components/ui/Spinner";
import { getErrorMessage } from "@/lib/api/client";
import { getCustomerOverview } from "@/lib/api/customer";
import { createOrder } from "@/lib/api/orders";
import { createCheckout } from "@/lib/api/payments";
import { useAuth } from "@/providers/AuthProvider";

function CheckoutForm() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [cartItems, setCartItems] = useState(0);
  const [form, setForm] = useState({
    shippingName: "",
    shippingEmail: "",
    shippingPhone: "",
    shippingAddress: "",
    shippingCity: "",
    shippingZip: "",
    shippingCountry: "US",
  });

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        shippingName: user.name,
        shippingEmail: user.email,
      }));
      getCustomerOverview()
        .then((data) => setCartItems(data.cart.itemCount))
        .catch(() => undefined);
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login?redirect=/checkout");
      return;
    }
    if (cartItems === 0) {
      toast.error("Your cart is empty. Add items via seed data or cart API.");
      return;
    }
    setLoading(true);
    try {
      const order = await createOrder(form);
      const session = await createCheckout(order.id);
      window.location.href = session.checkoutUrl;
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-zinc-900">Checkout</h1>
      <p className="mt-1 text-zinc-600">
        {cartItems > 0
          ? `${cartItems} item(s) in your cart`
          : "Your cart is empty — demo cart is pre-seeded for demo@shopnexus.com"}
      </p>

      <Card className="mt-6">
        <CardHeader>
          <h2 className="font-semibold">Shipping Information</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="shippingName">Full name</Label>
                <Input
                  id="shippingName"
                  name="shippingName"
                  required
                  value={form.shippingName}
                  onChange={handleChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="shippingEmail">Email</Label>
                <Input
                  id="shippingEmail"
                  name="shippingEmail"
                  type="email"
                  required
                  value={form.shippingEmail}
                  onChange={handleChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="shippingPhone">Phone</Label>
                <Input
                  id="shippingPhone"
                  name="shippingPhone"
                  required
                  value={form.shippingPhone}
                  onChange={handleChange}
                  className="mt-1"
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="shippingAddress">Address</Label>
                <Input
                  id="shippingAddress"
                  name="shippingAddress"
                  required
                  value={form.shippingAddress}
                  onChange={handleChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="shippingCity">City</Label>
                <Input
                  id="shippingCity"
                  name="shippingCity"
                  required
                  value={form.shippingCity}
                  onChange={handleChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="shippingZip">ZIP code</Label>
                <Input
                  id="shippingZip"
                  name="shippingZip"
                  required
                  value={form.shippingZip}
                  onChange={handleChange}
                  className="mt-1"
                />
              </div>
            </div>
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={loading}
              disabled={cartItems === 0}
            >
              Place Order & Pay
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute roles={["CUSTOMER"]} redirectTo="/login">
      <CheckoutForm />
    </ProtectedRoute>
  );
}
