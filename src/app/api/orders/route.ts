import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const orderSchema = z.object({
  shippingName: z.string().min(1),
  shippingAddress: z.string().min(1),
  shippingCity: z.string().min(1),
  shippingState: z.string().min(1),
  shippingZip: z.string().min(1),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: {
      items: {
        include: {
          product: { select: { name: true, slug: true } },
          variant: { select: { size: true, color: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid shipping info" }, { status: 400 });
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: {
      variant: { include: { product: true } },
    },
  });

  if (cartItems.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  // Validate stock and calculate total
  let totalAmount = 0;
  for (const item of cartItems) {
    if (item.variant.stock < item.quantity) {
      return NextResponse.json(
        { error: `Insufficient stock for ${item.variant.product.name} (${item.variant.size}/${item.variant.color})` },
        { status: 400 }
      );
    }
    const unitPrice =
      Number(item.variant.product.price) + Number(item.variant.priceAdj);
    totalAmount += unitPrice * item.quantity;
  }

  const order = await prisma.$transaction(async (tx) => {
    // Decrement stock
    for (const item of cartItems) {
      await tx.productVariant.update({
        where: { id: item.variant.id },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Create order
    const newOrder = await tx.order.create({
      data: {
        userId: session.user.id,
        totalAmount,
        ...parsed.data,
        items: {
          create: cartItems.map((item) => ({
            productId: item.variant.productId,
            variantId: item.variant.id,
            vendorId: item.variant.product.vendorId,
            quantity: item.quantity,
            unitPrice:
              Number(item.variant.product.price) + Number(item.variant.priceAdj),
          })),
        },
      },
      include: { items: true },
    });

    // Clear cart
    await tx.cartItem.deleteMany({ where: { userId: session.user.id } });

    return newOrder;
  });

  return NextResponse.json(order, { status: 201 });
}
