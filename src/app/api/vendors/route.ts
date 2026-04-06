import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const state = params.get("state");
  const q = params.get("q");

  const where: Record<string, unknown> = { status: "APPROVED" };
  if (state) where.state = state;
  if (q) where.storeName = { contains: q, mode: "insensitive" };

  const vendors = await prisma.vendor.findMany({
    where,
    include: { _count: { select: { products: true } } },
    orderBy: { storeName: "asc" },
  });

  return NextResponse.json(vendors);
}
