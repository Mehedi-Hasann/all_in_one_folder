import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/fetch";
import { Product } from "@/types";

export default async function HomePage() {
  const products =
    (await apiFetch<Product[]>("/products?limit=4&sortBy=createdAt")) ?? [];

  return (
    <>
      <section className="bg-zinc-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-20 sm:px-6 lg:py-28">
          <p className="text-sm font-medium uppercase tracking-widest text-orange-400">
            Welcome to ShopNexus
          </p>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Everything you need, delivered to your door
          </h1>
          <p className="max-w-lg text-lg text-zinc-300">
            Discover curated products at competitive prices. Secure checkout
            powered by Stripe.
          </p>
          <Link href="/products">
            <Button variant="secondary" size="lg">
              Shop Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900">Featured Products</h2>
            <p className="mt-1 text-zinc-600">Hand-picked items just for you</p>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-orange-600 hover:text-orange-700"
          >
            View all →
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-center text-zinc-500">
            No products available. Start the backend and run seed data.
          </p>
        )}
      </section>
    </>
  );
}
