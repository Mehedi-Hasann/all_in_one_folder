import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AccountNav } from "@/components/layout/AccountNav";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute roles={["CUSTOMER", "ADMIN"]}>
      <div className="flex min-h-screen flex-col">
        <Header />
        <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:flex-row">
          <aside className="hidden w-48 shrink-0 lg:block">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
              My Account
            </h2>
            <AccountNav />
          </aside>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
        <Footer />
      </div>
    </ProtectedRoute>
  );
}
