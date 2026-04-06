import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: vendorId } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor || (vendor.userId !== session.user.id && session.user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const orderItems = await prisma.orderItem.findMany({
    where: { vendorId },
    include: {
      product: { select: { name: true, slug: true } },
      variant: { select: { size: true, color: true } },
      order: {
        select: { id: true, status: true, createdAt: true, shippingName: true },
      },
    },
    orderBy: { order: { createdAt: "desc" } },
  });

  return NextResponse.json(orderItems);
}
