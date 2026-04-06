import { prisma } from "@/lib/prisma";
import ProductGrid from "@/components/product/ProductGrid";
import ProductFilters from "@/components/product/ProductFilters";
import Pagination from "@/components/ui/Pagination";
import { ITEMS_PER_PAGE, GENDER_LABELS } from "@/lib/constants";
import { Gender, Prisma } from "@prisma/client";

const productSelect = {
  id: true, name: true, slug: true, price: true, compareAt: true, gender: true,
  images: { select: { url: true, alt: true }, orderBy: { position: "asc" as const }, take: 1 },
  vendor: { select: { storeName: true, slug: true, city: true, state: true } },
  category: { select: { name: true, slug: true } },
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const q = params.q;
  const category = params.category;
  const gender = params.gender;
  const vendor = params.vendor;
  const state = params.state;
  const sort = params.sort;

  const where: Prisma.ProductWhereInput = { published: true };
  if (q) where.name = { contains: q, mode: "insensitive" };
  if (category) where.category = { slug: category };
  if (gender && Object.values(Gender).includes(gender as Gender)) {
    where.gender = gender as Gender;
  }
  if (vendor) where.vendor = { slug: vendor };
  if (state) where.vendor = { ...(where.vendor as Prisma.VendorWhereInput || {}), state };

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "price_asc") orderBy = { price: "asc" };
  else if (sort === "price_desc") orderBy = { price: "desc" };
  else if (sort === "name_asc") orderBy = { name: "asc" };

  const [products, total, categories, vendors, statesList] = await Promise.all([
    prisma.product.findMany({
      where,
      select: productSelect,
      orderBy,
      skip: (page - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ select: { name: true, slug: true }, orderBy: { name: "asc" } }),
    prisma.vendor.findMany({
      where: { status: "APPROVED" },
      select: { storeName: true, slug: true },
      orderBy: { storeName: "asc" },
    }),
    prisma.vendor.findMany({
      where: { status: "APPROVED" },
      select: { state: true },
      distinct: ["state"],
      orderBy: { state: "asc" },
    }),
  ]);

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  const title = gender
    ? `${GENDER_LABELS[gender] || gender} Products`
    : q
      ? `Results for "${q}"`
      : "All Products";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">{title}</h1>
      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full lg:w-56 flex-shrink-0">
          <ProductFilters
            categories={categories}
            vendors={vendors}
            states={statesList.map((s) => s.state)}
          />
        </aside>
        <div className="flex-1">
          <p className="mb-4 text-sm text-gray-500">{total} products</p>
          <ProductGrid products={products} />
          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination currentPage={page} totalPages={totalPages} basePath="/products" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
