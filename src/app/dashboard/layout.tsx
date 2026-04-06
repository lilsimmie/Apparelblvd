"use client";

import { useSession } from "next-auth/react";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardSidebar from "@/components/layout/DashboardSidebar";
import Spinner from "@/components/ui/Spinner";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <AuthGuard allowedRoles={["BUYER", "VENDOR", "ADMIN"]}>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 lg:flex-row">
        <aside className="w-full lg:w-56 flex-shrink-0">
          <DashboardSidebar role={session?.user?.role || "BUYER"} />
        </aside>
        <div className="flex-1">{children}</div>
      </div>
    </AuthGuard>
  );
}
