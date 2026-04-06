"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Spinner from "@/components/ui/Spinner";
import { Package, ShoppingBag, DollarSign } from "lucide-react";

interface Stats {
  productCount: number;
  orderCount: number;
  revenue: number;
}

export default function VendorDashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.vendorId) return;
    fetch(`/api/vendors/${session.user.vendorId}`)
      .then((r) => r.json())
      .then((data) => {
        setStats({
          productCount: data._count?.products || data.products?.length || 0,
          orderCount: 0,
          revenue: 0,
        });
      })
      .finally(() => setLoading(false));
  }, [session]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Vendor Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-6">
          <Package className="h-10 w-10 text-gray-400" />
          <div>
            <p className="text-2xl font-bold">{stats?.productCount || 0}</p>
            <p className="text-sm text-gray-500">Products</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-6">
          <ShoppingBag className="h-10 w-10 text-gray-400" />
          <div>
            <p className="text-2xl font-bold">{stats?.orderCount || 0}</p>
            <p className="text-sm text-gray-500">Orders</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-6">
          <DollarSign className="h-10 w-10 text-gray-400" />
          <div>
            <p className="text-2xl font-bold">${stats?.revenue || 0}</p>
            <p className="text-sm text-gray-500">Revenue</p>
          </div>
        </div>
      </div>
    </div>
  );
}
