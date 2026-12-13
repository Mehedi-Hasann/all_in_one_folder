"use client";

import { useRouter } from "next/navigation";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  const router = useRouter();

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900">Add Product</h1>
      <p className="mt-1 text-zinc-600">Create a new product listing</p>
      <Card className="mt-6">
        <CardHeader>
          <h2 className="font-semibold">Product Details</h2>
        </CardHeader>
        <CardBody>
          <ProductForm onSuccess={() => router.push("/admin/products")} />
        </CardBody>
      </Card>
    </div>
  );
}
