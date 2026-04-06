import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const { itemId } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { quantity } = await req.json();
  if (!quantity || quantity < 1) {
    return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
  }

  const cartItem = await prisma.cartItem.findFirst({
    where: { id: itemId, userId: session.user.id },
    include: { variant: true },
  });
  if (!cartItem) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (quantity > cartItem.variant.stock) {
    return NextResponse.json({ error: "Insufficient stock" }, { status: 400 });
  }

  const updated = await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const { itemId } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.cartItem.deleteMany({
    where: { id: itemId, userId: session.user.id },
  });
  return NextResponse.json({ success: true });
}
