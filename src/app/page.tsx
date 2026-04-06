import HeroSection from "@/components/home/HeroSection";
import FilterEntryPoints from "@/components/home/FilterEntryPoints";
import TopSellingCarousel from "@/components/home/TopSellingCarousel";
import TopStoresSection from "@/components/home/TopStoresSection";
import TopByStateSection from "@/components/home/TopByStateSection";
import { prisma } from "@/lib/prisma";

const productSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  compareAt: true,
  gender: true,
  images: {
    select: { url: true, alt: true },
    orderBy: { position: "asc" as const },
    take: 1,
  },
  vendor: { select: { storeName: true, slug: true, city: true, state: true } },
  category: { select: { name: true, slug: true } },
};

export default async function HomePage() {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  // Try to get top selling products from recent orders
  const topOrderItems = await prisma.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    where: { order: { createdAt: { gte: oneWeekAgo } } },
    orderBy: { _sum: { quantity: "desc" } },
    take: 50,
  });

  let products;
  if (topOrderItems.length >= 8) {
    const ids = topOrderItems.map((i) => i.productId);
    products = await prisma.product.findMany({
      where: { id: { in: ids }, published: true },
      select: productSelect,
    });
  } else {
    // Fallback to newest published products
    products = await prisma.product.findMany({
      where: { published: true },
      select: productSelect,
      orderBy: { createdAt: "desc" },
      take: 30,
    });
  }

  const male = products.filter((p) => p.gender === "MALE").slice(0, 8);
  const female = products.filter((p) => p.gender === "FEMALE").slice(0, 8);
  const unisex = products.filter((p) => p.gender === "UNISEX").slice(0, 8);

  // Top stores
  const topVendorItems = await prisma.orderItem.groupBy({
    by: ["vendorId"],
    _sum: { quantity: true },
    where: { order: { createdAt: { gte: oneWeekAgo } } },
    orderBy: { _sum: { quantity: "desc" } },
    take: 8,
  });

  let topStores;
  if (topVendorItems.length > 0) {
    const vendors = await prisma.vendor.findMany({
      where: { id: { in: topVendorItems.map((v) => v.vendorId) } },
      select: { id: true, storeName: true, slug: true, logo: true, city: true, state: true },
    });
    topStores = vendors.map((v) => ({
      ...v,
      salesCount: topVendorItems.find((i) => i.vendorId === v.id)?._sum.quantity || 0,
    }));
  } else {
    const vendors = await prisma.vendor.findMany({
      where: { status: "APPROVED" },
      select: {
        id: true, storeName: true, slug: true, logo: true, city: true, state: true,
        _count: { select: { products: true } },
      },
      orderBy: { products: { _count: "desc" } },
      take: 8,
    });
    topStores = vendors.map((v) => ({
      ...v,
      salesCount: v._count.products,
    }));
  }

  // By state
  const stateMap: Record<string, typeof products> = {};
  products.forEach((p) => {
    const s = p.vendor.state;
    if (!stateMap[s]) stateMap[s] = [];
    if (stateMap[s].length < 4) stateMap[s].push(p);
  });
  const byState = Object.entries(stateMap)
    .map(([state, prods]) => ({ state, products: prods }))
    .slice(0, 5);

  return (
    <>
      <HeroSection />
      <FilterEntryPoints />
      <TopSellingCarousel
        title="Trending Men's"
        products={male}
        viewAllHref="/products?gender=MALE"
      />
      <TopSellingCarousel
        title="Trending Women's"
        products={female}
        viewAllHref="/products?gender=FEMALE"
      />
      <TopSellingCarousel
        title="Trending Unisex"
        products={unisex}
        viewAllHref="/products?gender=UNISEX"
      />
      <TopStoresSection stores={topStores} />
      <TopByStateSection stateData={byState} />
    </>
  );
}
