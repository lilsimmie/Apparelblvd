import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductGallery from "@/components/product/ProductGallery";
import AddToCartSection from "./AddToCartSection";
import ProductGrid from "@/components/product/ProductGrid";
import Badge from "@/components/ui/Badge";
import PriceTag from "@/components/ui/PriceTag";
import { GENDER_LABELS } from "@/lib/constants";
import Link from "next/link";
import { MapPin } from "lucide-react";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: true,
      vendor: {
        select: { id: true, storeName: true, slug: true, logo: true, city: true, state: true },
      },
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  if (!product || !product.published) notFound();

  const related = await prisma.product.findMany({
    where: { vendorId: product.vendor.id, published: true, id: { not: product.id } },
    select: {
      id: true, name: true, slug: true, price: true, compareAt: true, gender: true,
      images: { select: { url: true, alt: true }, take: 1, orderBy: { position: "asc" } },
      vendor: { select: { storeName: true, slug: true, city: true, state: true } },
      category: { select: { name: true, slug: true } },
    },
    take: 4,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <ProductGallery
          images={product.images.map((img) => ({
            url: img.url,
            alt: img.alt,
          }))}
        />
        <div className="space-y-4">
          <div>
            <Link
              href={`/vendors/${product.vendor.slug}`}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-black"
            >
              {product.vendor.storeName}
              <span className="flex items-center gap-0.5 text-xs text-gray-400">
                <MapPin className="h-3 w-3" />
                {product.vendor.city}, {product.vendor.state}
              </span>
            </Link>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              {product.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <PriceTag
              price={Number(product.price)}
              compareAt={product.compareAt ? Number(product.compareAt) : null}
              className="text-2xl"
            />
            <Badge variant="default">{GENDER_LABELS[product.gender]}</Badge>
            <Badge variant="info">{product.category.name}</Badge>
          </div>

          <p className="text-gray-600 leading-relaxed">{product.description}</p>

          <AddToCartSection variants={product.variants} />
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="mb-6 text-2xl font-bold">
            More from {product.vendor.storeName}
          </h2>
          <ProductGrid products={related} />
        </div>
      )}
    </div>
  );
}
