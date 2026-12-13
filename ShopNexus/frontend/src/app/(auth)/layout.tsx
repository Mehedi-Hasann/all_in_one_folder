import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4">
      <Link
        href="/"
        className="mb-8 text-2xl font-bold text-zinc-900"
      >
        Shop<span className="text-orange-500">Nexus</span>
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
