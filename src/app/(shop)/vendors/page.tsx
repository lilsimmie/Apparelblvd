import { prisma } from "@/lib/prisma";
import VendorCard from "@/components/vendor/VendorCard";
import LocationFilter from "@/components/filters/LocationFilter";
import BrandFilter from "@/components/filters/BrandFilter";

export default async function VendorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const view = params.view || "list";

  const vendors = await prisma.vendor.findMany({
    where: { status: "APPROVED" },
    include: { _count: { select: { products: true } } },
    orderBy: { storeName: "asc" },
  });

  const vendorData = vendors.map((v) => ({
    ...v,
    productCount: v._count.products,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Browse Brands</h1>

      {view === "map" ? (
        <LocationFilter
          vendors={vendorData.map((v) => ({
            storeName: v.storeName,
            slug: v.slug,
            city: v.city,
            state: v.state,
          }))}
        />
      ) : view === "brand" ? (
        <BrandFilter
          vendors={vendorData.map((v) => ({
            storeName: v.storeName,
            slug: v.slug,
            logo: v.logo,
          }))}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {vendorData.map((v) => (
            <VendorCard key={v.id} vendor={v} />
          ))}
          {vendorData.length === 0 && (
            <p className="col-span-full py-20 text-center text-gray-500">
              No vendors yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
