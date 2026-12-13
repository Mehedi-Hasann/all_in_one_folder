import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-zinc-50">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover transition-transform group-hover:scale-105"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <Badge className="bg-white text-zinc-900">Out of stock</Badge>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-zinc-500">{product.category.name}</p>
        <h3 className="mt-1 line-clamp-2 font-medium text-zinc-900 group-hover:text-orange-600">
          {product.name}
        </h3>
        <p className="mt-auto pt-2 text-lg font-semibold text-zinc-900">
          {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  );
}
