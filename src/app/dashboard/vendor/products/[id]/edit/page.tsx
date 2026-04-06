"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProductForm from "@/components/product/ProductForm";
import Spinner from "@/components/ui/Spinner";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch(`/api/products/${id}`).then((r) => r.json()),
    ])
      .then(([cats, prod]) => {
        setCategories(cats);
        setProduct(prod);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !product) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Edit Product</h1>
      <ProductForm
        categories={categories}
        initialData={{
          id: product.id as string,
          name: product.name as string,
          description: product.description as string,
          categoryId: product.categoryId as string,
          gender: product.gender as string,
          price: Number(product.price),
          compareAt: product.compareAt ? Number(product.compareAt) : null,
          published: product.published as boolean,
          variants: ((product.variants as Array<Record<string, unknown>>) || []).map((v) => ({
            size: v.size as string,
            color: v.color as string,
            sku: v.sku as string,
            stock: v.stock as number,
            priceAdj: Number(v.priceAdj),
          })),
          imageUrls: ((product.images as Array<Record<string, unknown>>) || []).map(
            (img) => img.url as string
          ),
        }}
      />
    </div>
  );
}
