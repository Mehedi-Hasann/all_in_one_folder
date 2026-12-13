import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-lg font-bold text-zinc-900">
              Shop<span className="text-orange-500">Nexus</span>
            </p>
            <p className="mt-2 max-w-sm text-sm text-zinc-600">
              Your trusted destination for quality products. Fast shipping, secure
              checkout, and exceptional service.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-zinc-900">Shop</h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li>
                <Link href="/products" className="hover:text-zinc-900">
                  All Products
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-zinc-900">Account</h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li>
                <Link href="/account" className="hover:text-zinc-900">
                  My Profile
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-zinc-900">
                  My Orders
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-8 border-t border-zinc-200 pt-8 text-center text-sm text-zinc-500">
          © {new Date().getFullYear()} ShopNexus. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
