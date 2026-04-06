import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductGrid from "@/components/product/ProductGrid";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
  });

  if (!category) notFound();

  const products = await prisma.product.findMany({
    where: { categoryId: category.id, published: true },
    select: {
      id: true, name: true, slug: true, price: true, compareAt: true, gender: true,
      images: { select: { url: true, alt: true }, take: 1, orderBy: { position: "asc" } },
      vendor: { select: { storeName: true, slug: true, city: true, state: true } },
      category: { select: { name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">{category.name}</h1>
      <ProductGrid
        products={products}
        emptyMessage={`No ${category.name.toLowerCase()} products yet.`}
      />
    </div>
  );
}
