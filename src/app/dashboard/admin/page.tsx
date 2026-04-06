"use client";

import { useEffect, useState } from "react";
import Spinner from "@/components/ui/Spinner";
import { Users, Store, Package, ShoppingBag } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, vendors: 0, products: 0, orders: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : { users: 0, vendors: 0, products: 0, orders: 0 }))
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex min-h-[40vh] items-center justify-center"><Spinner size="lg" /></div>;

  const cards = [
    { label: "Users", count: stats.users, icon: Users },
    { label: "Vendors", count: stats.vendors, icon: Store },
    { label: "Products", count: stats.products, icon: Package },
    { label: "Orders", count: stats.orders, icon: ShoppingBag },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Admin Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="flex items-center gap-4 rounded-lg border border-gray-200 p-6">
            <c.icon className="h-10 w-10 text-gray-400" />
            <div>
              <p className="text-2xl font-bold">{c.count}</p>
              <p className="text-sm text-gray-500">{c.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
