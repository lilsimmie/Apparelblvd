import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import StorefrontHeader from "@/components/vendor/StorefrontHeader";
import ProductGrid from "@/components/product/ProductGrid";

export default async function VendorStorefrontPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const categoryFilter = sp.category;
  const searchQuery = sp.q;

  const vendor = await prisma.vendor.findUnique({
    where: { slug },
  });

  if (!vendor || vendor.status !== "APPROVED") notFound();

  const where: Record<string, unknown> = {
    vendorId: vendor.id,
    published: true,
  };
  if (categoryFilter) where.category = { slug: categoryFilter };
  if (searchQuery) where.name = { contains: searchQuery, mode: "insensitive" };

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      select: {
        id: true, name: true, slug: true, price: true, compareAt: true, gender: true,
        images: { select: { url: true, alt: true }, take: 1, orderBy: { position: "asc" } },
        vendor: { select: { storeName: true, slug: true, city: true, state: true } },
        category: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      where: {
        products: { some: { vendorId: vendor.id, published: true } },
      },
      select: { name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div>
      <StorefrontHeader vendor={vendor} />

      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Store-level search and category filter */}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <form method="GET" className="flex gap-2">
            <input
              type="text"
              name="q"
              placeholder="Search this store..."
              defaultValue={searchQuery || ""}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
            />
            <button
              type="submit"
              className="rounded-md bg-black px-3 py-1.5 text-sm text-white hover:bg-gray-800"
            >
              Search
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            <a
              href={`/vendors/${slug}`}
              className={`rounded-full border px-3 py-1 text-sm ${!categoryFilter ? "bg-black text-white" : "border-gray-300 text-gray-600 hover:border-black"}`}
            >
              All
            </a>
            {categories.map((cat) => (
              <a
                key={cat.slug}
                href={`/vendors/${slug}?category=${cat.slug}`}
                className={`rounded-full border px-3 py-1 text-sm ${categoryFilter === cat.slug ? "bg-black text-white" : "border-gray-300 text-gray-600 hover:border-black"}`}
              >
                {cat.name}
              </a>
            ))}
          </div>
        </div>

        <ProductGrid
          products={products}
          emptyMessage="No products in this store yet."
        />
      </div>
    </div>
  );
}
