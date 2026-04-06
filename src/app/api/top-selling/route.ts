import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const productSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  compareAt: true,
  gender: true,
  images: { select: { url: true, alt: true }, orderBy: { position: "asc" as const }, take: 1 },
  vendor: { select: { storeName: true, slug: true, city: true, state: true } },
  category: { select: { name: true, slug: true } },
};

export async function GET() {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  // Get top selling products by order items in the last 7 days
  const topOrderItems = await prisma.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    where: { order: { createdAt: { gte: oneWeekAgo } } },
    orderBy: { _sum: { quantity: "desc" } },
    take: 50,
  });

  const topProductIds = topOrderItems.map((item) => item.productId);

  let topProducts = await prisma.product.findMany({
    where: { id: { in: topProductIds }, published: true },
    select: productSelect,
  });

  // If not enough sales data, fall back to newest published products
  if (topProducts.length < 8) {
    topProducts = await prisma.product.findMany({
      where: { published: true },
      select: productSelect,
      orderBy: { createdAt: "desc" },
      take: 24,
    });
  }

  const male = topProducts.filter((p) => p.gender === "MALE").slice(0, 8);
  const female = topProducts.filter((p) => p.gender === "FEMALE").slice(0, 8);
  const unisex = topProducts.filter((p) => p.gender === "UNISEX").slice(0, 8);

  // Top stores by order volume
  const topVendorItems = await prisma.orderItem.groupBy({
    by: ["vendorId"],
    _sum: { quantity: true },
    where: { order: { createdAt: { gte: oneWeekAgo } } },
    orderBy: { _sum: { quantity: "desc" } },
    take: 8,
  });

  let topStores: {
    id: string;
    storeName: string;
    slug: string;
    logo: string | null;
    city: string;
    state: string;
    salesCount: number;
  }[] = [];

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
    // Fallback: show vendors with most products
    const vendors = await prisma.vendor.findMany({
      where: { status: "APPROVED" },
      select: { id: true, storeName: true, slug: true, logo: true, city: true, state: true, _count: { select: { products: true } } },
      orderBy: { products: { _count: "desc" } },
      take: 8,
    });
    topStores = vendors.map((v) => ({
      id: v.id,
      storeName: v.storeName,
      slug: v.slug,
      logo: v.logo,
      city: v.city,
      state: v.state,
      salesCount: v._count.products,
    }));
  }

  // Top by state
  const stateMap: Record<string, typeof topProducts> = {};
  topProducts.forEach((p) => {
    const state = p.vendor.state;
    if (!stateMap[state]) stateMap[state] = [];
    if (stateMap[state].length < 4) stateMap[state].push(p);
  });
  const byState = Object.entries(stateMap)
    .map(([state, products]) => ({ state, products }))
    .slice(0, 5);

  return NextResponse.json({ male, female, unisex, topStores, byState });
}
