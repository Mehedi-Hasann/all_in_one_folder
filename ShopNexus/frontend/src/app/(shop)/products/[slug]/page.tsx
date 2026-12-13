import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/fetch";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await apiFetch<Product>(`/products/${slug}`);

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav className="mb-6 text-sm text-zinc-500">
        <Link href="/products" className="hover:text-zinc-900">
          Products
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>

        <div className="flex flex-col">
          <Badge className="w-fit">{product.category.name}</Badge>
          <h1 className="mt-3 text-3xl font-bold text-zinc-900">{product.name}</h1>
          <p className="mt-4 text-3xl font-semibold text-zinc-900">
            {formatPrice(product.price)}
          </p>

          <p className="mt-2 text-sm text-zinc-500">
            {product.stock > 0 ? (
              <span className="text-green-600">
                In stock ({product.stock} available)
              </span>
            ) : (
              <span className="text-red-600">Out of stock</span>
            )}
          </p>

          <p className="mt-6 leading-relaxed text-zinc-600">{product.description}</p>

          <div className="mt-8 flex gap-3">
            <Link href="/checkout">
              <Button variant="secondary" size="lg" disabled={product.stock === 0}>
                Buy Now
              </Button>
            </Link>
            <Link href="/products">
              <Button variant="outline" size="lg">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
