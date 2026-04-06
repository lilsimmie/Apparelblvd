import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import { Gender, Prisma } from "@prisma/client";

const productSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  compareAt: true,
  gender: true,
  images: { select: { url: true, alt: true }, orderBy: { position: "asc" as const } },
  vendor: { select: { storeName: true, slug: true, city: true, state: true } },
  category: { select: { name: true, slug: true } },
};

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const page = parseInt(params.get("page") || "1");
  const limit = parseInt(params.get("limit") || String(ITEMS_PER_PAGE));
  const q = params.get("q");
  const category = params.get("category");
  const gender = params.get("gender");
  const vendor = params.get("vendor");
  const state = params.get("state");
  const sort = params.get("sort");

  const where: Prisma.ProductWhereInput = { published: true };
  if (q) where.name = { contains: q, mode: "insensitive" };
  if (category) where.category = { slug: category };
  if (gender && Object.values(Gender).includes(gender as Gender)) {
    where.gender = gender as Gender;
  }
  if (vendor) where.vendor = { slug: vendor };
  if (state) where.vendor = { ...where.vendor as Prisma.VendorWhereInput, state };

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "price_asc") orderBy = { price: "asc" };
  else if (sort === "price_desc") orderBy = { price: "desc" };
  else if (sort === "name_asc") orderBy = { name: "asc" };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: productSelect,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    products,
    page,
    totalPages: Math.ceil(total / limit),
    total,
  });
}

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  categoryId: z.string().min(1),
  gender: z.enum(["MALE", "FEMALE", "UNISEX"]),
  price: z.number().positive(),
  compareAt: z.number().positive().nullable(),
  published: z.boolean(),
  variants: z.array(
    z.object({
      size: z.string().min(1),
      color: z.string().min(1),
      sku: z.string().min(1),
      stock: z.number().int().min(0),
      priceAdj: z.number(),
    })
  ),
  imageUrls: z.array(z.string()),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vendor = await prisma.vendor.findUnique({
    where: { userId: session.user.id },
  });
  if (!vendor || vendor.status !== "APPROVED") {
    return NextResponse.json({ error: "Not an approved vendor" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const slug = slugify(data.name) + "-" + Date.now().toString(36);

  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      categoryId: data.categoryId,
      gender: data.gender,
      price: data.price,
      compareAt: data.compareAt,
      published: data.published,
      vendorId: vendor.id,
      images: {
        create: data.imageUrls.map((url, i) => ({ url, position: i })),
      },
      variants: {
        create: data.variants.map((v) => ({
          size: v.size,
          color: v.color,
          sku: v.sku,
          stock: v.stock,
          priceAdj: v.priceAdj,
        })),
      },
    },
  });

  return NextResponse.json(product, { status: 201 });
}
