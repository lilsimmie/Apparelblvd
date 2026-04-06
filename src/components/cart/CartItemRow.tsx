"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface Props {
  item: {
    id: string;
    quantity: number;
    variant: {
      id: string;
      size: string;
      color: string;
      stock: number;
      priceAdj: string;
      product: {
        id: string;
        name: string;
        slug: string;
        price: string;
        images: { url: string; alt: string | null }[];
        vendor: { storeName: string; slug: string };
      };
    };
  };
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
}

export default function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
}: Props) {
  const { variant } = item;
  const { product } = variant;
  const unitPrice = parseFloat(product.price) + parseFloat(variant.priceAdj);
  const image = product.images[0];

  return (
    <div className="flex gap-4 border-b border-gray-200 py-4">
      <div className="relative h-24 w-20 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt || product.name}
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-gray-400">
            No img
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <Link
            href={`/products/${product.slug}`}
            className="font-medium text-gray-900 hover:underline"
          >
            {product.name}
          </Link>
          <p className="text-xs text-gray-500">
            {variant.color} / {variant.size} &middot;{" "}
            {product.vendor.storeName}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                item.quantity > 1
                  ? onUpdateQuantity(item.id, item.quantity - 1)
                  : onRemove(item.id)
              }
              className="rounded border border-gray-300 p-1 hover:bg-gray-100"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[2rem] text-center text-sm">
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= variant.stock}
              className="rounded border border-gray-300 p-1 hover:bg-gray-100 disabled:opacity-30"
            >
              <Plus className="h-3 w-3" />
            </button>
            <button
              onClick={() => onRemove(item.id)}
              className="ml-2 text-gray-400 hover:text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <p className="font-medium">{formatPrice(unitPrice * item.quantity)}</p>
        </div>
      </div>
    </div>
  );
}
