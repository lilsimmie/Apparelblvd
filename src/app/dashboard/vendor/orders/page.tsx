"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import { formatPrice } from "@/lib/utils";

interface VendorOrder {
  id: string;
  quantity: number;
  unitPrice: string;
  product: { name: string };
  variant: { size: string; color: string };
  order: { id: string; status: string; createdAt: string; shippingName: string };
}

export default function VendorOrdersPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.vendorId) return;
    // Fetch order items for this vendor
    fetch(`/api/vendors/${session.user.vendorId}/orders`)
      .then((r) => {
        if (!r.ok) return [];
        return r.json();
      })
      .then(setOrders)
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
      <h1 className="mb-6 text-2xl font-bold">Orders</h1>
      {orders.length === 0 ? (
        <p className="py-10 text-center text-gray-500">No orders yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-2 font-medium">Order</th>
                <th className="pb-2 font-medium">Product</th>
                <th className="pb-2 font-medium">Variant</th>
                <th className="pb-2 font-medium">Qty</th>
                <th className="pb-2 font-medium">Total</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((item) => (
                <tr key={item.id} className="border-b">
                  <td className="py-3 font-mono text-xs">
                    {item.order?.id?.slice(0, 8)}...
                  </td>
                  <td className="py-3">{item.product?.name}</td>
                  <td className="py-3">
                    {item.variant?.color}/{item.variant?.size}
                  </td>
                  <td className="py-3">{item.quantity}</td>
                  <td className="py-3">
                    {formatPrice(Number(item.unitPrice) * item.quantity)}
                  </td>
                  <td className="py-3">
                    <Badge
                      variant={
                        item.order?.status === "DELIVERED" ? "success" : "warning"
                      }
                    >
                      {item.order?.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
