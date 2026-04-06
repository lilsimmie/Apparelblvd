"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { formatPrice } from "@/lib/utils";
import { GENDER_LABELS } from "@/lib/constants";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: string;
  gender: string;
  published: boolean;
  _count?: { variants: number };
}

export default function VendorProductsPage() {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = () => {
    if (!session?.user?.vendorId) return;
    fetch(`/api/vendors/${session.user.vendorId}`)
      .then((r) => r.json())
      .then((data) => setProducts(data.products || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, [session]);

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Product deleted");
      fetchProducts();
    } else {
      toast.error("Failed to delete");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link href="/dashboard/vendor/products/new">
          <Button size="sm">
            <Plus className="mr-1 h-4 w-4" /> New Product
          </Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="py-10 text-center text-gray-500">
          No products yet. Create your first one!
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Price</th>
                <th className="pb-2 font-medium">Gender</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b">
                  <td className="py-3 font-medium">{p.name}</td>
                  <td className="py-3">{formatPrice(p.price)}</td>
                  <td className="py-3">
                    {GENDER_LABELS[p.gender] || p.gender}
                  </td>
                  <td className="py-3">
                    <Badge variant={p.published ? "success" : "warning"}>
                      {p.published ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <Link
                        href={`/dashboard/vendor/products/${p.id}/edit`}
                        className="text-gray-400 hover:text-black"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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
