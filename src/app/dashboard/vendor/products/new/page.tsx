"use client";

import { useEffect, useState } from "react";
import ProductForm from "@/components/product/ProductForm";
import Spinner from "@/components/ui/Spinner";

export default function NewProductPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">New Product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
