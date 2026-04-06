import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const vendor = await prisma.vendor.findFirst({
    where: { OR: [{ id }, { slug: id }], status: "APPROVED" },
    include: {
      products: {
        where: { published: true },
        include: {
          images: { take: 1, orderBy: { position: "asc" } },
          category: { select: { name: true, slug: true } },
          vendor: { select: { storeName: true, slug: true, city: true, state: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      _count: { select: { products: true } },
    },
  });

  if (!vendor) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(vendor);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vendor = await prisma.vendor.findUnique({ where: { id } });
  if (!vendor || vendor.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const updated = await prisma.vendor.update({
    where: { id },
    data: {
      storeName: body.storeName,
      description: body.description,
      logo: body.logo,
      banner: body.banner,
      city: body.city,
      state: body.state,
      country: body.country,
    },
  });

  return NextResponse.json(updated);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { status } = await req.json();
  const vendor = await prisma.vendor.update({
    where: { id },
    data: { status },
  });
  return NextResponse.json(vendor);
}
