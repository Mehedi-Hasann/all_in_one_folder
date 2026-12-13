"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { ProductForm } from "@/components/admin/ProductForm";
import { getProducts } from "@/lib/api/products";
import { Product } from "@/types";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts({ limit: 100 })
      .then((res) => {
        const found = res.data.find((p) => p.id === id);
        setProduct(found ?? null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (!product) {
    return <p className="text-zinc-500">Product not found.</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900">Edit Product</h1>
      <p className="mt-1 text-zinc-600">{product.name}</p>
      <Card className="mt-6">
        <CardHeader>
          <h2 className="font-semibold">Product Details</h2>
        </CardHeader>
        <CardBody>
          <ProductForm
            product={product}
            onSuccess={() => router.push("/admin/products")}
          />
        </CardBody>
      </Card>
    </div>
  );
}
