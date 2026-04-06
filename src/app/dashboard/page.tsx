"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Spinner from "@/components/ui/Spinner";

export default function DashboardRedirect() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.replace("/login");
      return;
    }
    switch (session.user.role) {
      case "ADMIN":
        router.replace("/dashboard/admin");
        break;
      case "VENDOR":
        router.replace("/dashboard/vendor");
        break;
      default:
        router.replace("/dashboard/buyer/orders");
    }
  }, [session, status, router]);

  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}
