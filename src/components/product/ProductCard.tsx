import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import PriceTag from "@/components/ui/PriceTag";
import Badge from "@/components/ui/Badge";
import { GENDER_LABELS } from "@/lib/constants";
import type { ProductCardData } from "@/types";

export default function ProductCard({ product }: { product: ProductCardData }) {
  const image = product.images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block overflow-hidden rounded-lg border border-gray-200 bg-white transition-all hover:shadow-lg"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt || product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            No Image
          </div>
        )}
        <div className="absolute top-2 left-2">
          <Badge variant="default">{GENDER_LABELS[product.gender]}</Badge>
        </div>
        {product.compareAt && (
          <div className="absolute top-2 right-2">
            <Badge variant="danger">Sale</Badge>
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="text-xs text-gray-500">
          {product.vendor.storeName} &middot; {product.vendor.city},{" "}
          {product.vendor.state}
        </p>
        <h3 className="mt-1 font-medium text-gray-900 line-clamp-1 group-hover:text-black">
          {product.name}
        </h3>
        <div className="mt-1">
          <PriceTag
            price={Number(product.price)}
            compareAt={product.compareAt ? Number(product.compareAt) : null}
          />
        </div>
        <p className="mt-1 text-xs text-gray-400">{product.category.name}</p>
      </div>
    </Link>
  );
}
