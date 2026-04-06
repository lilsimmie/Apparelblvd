"use client";

import { useEffect, useState } from "react";
import Spinner from "@/components/ui/Spinner";

interface Category {
  id: string;
  name: string;
  slug: string;
  _count: { products: number };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex min-h-[40vh] items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Categories</h1>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-gray-500">
            <th className="pb-2 font-medium">Name</th>
            <th className="pb-2 font-medium">Slug</th>
            <th className="pb-2 font-medium">Products</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id} className="border-b">
              <td className="py-3 font-medium">{c.name}</td>
              <td className="py-3 text-gray-500">{c.slug}</td>
              <td className="py-3">{c._count?.products || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
