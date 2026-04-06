"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import { formatPrice } from "@/lib/utils";
import { ORDER_STATUS_COLORS } from "@/lib/constants";
import { ShoppingBag } from "lucide-react";

interface Order {
  id: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    unitPrice: string;
    product: { name: string; slug: string };
    variant: { size: string; color: string };
  }[];
}

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="py-20 text-center">
        <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-gray-300" />
        <h2 className="text-xl font-bold">No orders yet</h2>
        <Link
          href="/products"
          className="mt-4 inline-block text-sm text-gray-500 hover:text-black"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-lg border border-gray-200 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-mono text-gray-500">
                  {order.id.slice(0, 8)}...
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge
                  variant={
                    order.status === "DELIVERED"
                      ? "success"
                      : order.status === "CANCELLED"
                        ? "danger"
                        : "warning"
                  }
                >
                  {order.status}
                </Badge>
                <span className="font-semibold">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            </div>
            <div className="mt-3 space-y-1">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="text-gray-700 hover:text-black"
                  >
                    {item.product.name} ({item.variant.color}/{item.variant.size}) x{item.quantity}
                  </Link>
                  <span className="text-gray-500">
                    {formatPrice(Number(item.unitPrice) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
