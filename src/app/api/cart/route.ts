import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json([], { status: 200 });
  }

  const items = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { take: 1, orderBy: { position: "asc" } },
              vendor: { select: { storeName: true, slug: true } },
            },
          },
        },
      },
    },
  });

  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Please sign in to add items" }, { status: 401 });
  }

  const { variantId, quantity = 1 } = await req.json();
  if (!variantId) {
    return NextResponse.json({ error: "variantId required" }, { status: 400 });
  }

  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
  });
  if (!variant || variant.stock < quantity) {
    return NextResponse.json({ error: "Insufficient stock" }, { status: 400 });
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_variantId: { userId: session.user.id, variantId } },
  });

  if (existing) {
    const newQty = existing.quantity + quantity;
    if (newQty > variant.stock) {
      return NextResponse.json({ error: "Insufficient stock" }, { status: 400 });
    }
    const item = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty },
    });
    return NextResponse.json(item);
  }

  const item = await prisma.cartItem.create({
    data: { userId: session.user.id, variantId, quantity },
  });
  return NextResponse.json(item, { status: 201 });
}
