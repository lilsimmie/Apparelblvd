"use client";

import { cn } from "@/lib/utils";

interface Variant {
  id: string;
  size: string;
  color: string;
  stock: number;
  sku: string;
}

export default function VariantSelector({
  variants,
  selectedVariant,
  onSelect,
}: {
  variants: Variant[];
  selectedVariant: Variant | null;
  onSelect: (variant: Variant) => void;
}) {
  const colors = [...new Set(variants.map((v) => v.color))];
  const sizes = [...new Set(variants.map((v) => v.size))];

  const selectedColor = selectedVariant?.color || colors[0];
  const selectedSize = selectedVariant?.size;

  const getVariant = (size: string, color: string) =>
    variants.find((v) => v.size === size && v.color === color);

  return (
    <div className="space-y-4">
      {colors.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">
            Color: {selectedColor}
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => {
                  const v = selectedSize
                    ? getVariant(selectedSize, color)
                    : variants.find((v) => v.color === color);
                  if (v) onSelect(v);
                }}
                className={cn(
                  "rounded-full border-2 px-3 py-1 text-sm transition-colors",
                  selectedColor === color
                    ? "border-black bg-black text-white"
                    : "border-gray-300 hover:border-gray-500"
                )}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Size</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const variant = getVariant(size, selectedColor);
              const inStock = variant && variant.stock > 0;
              return (
                <button
                  key={size}
                  disabled={!inStock}
                  onClick={() => {
                    if (variant) onSelect(variant);
                  }}
                  className={cn(
                    "min-w-[3rem] rounded-md border-2 px-3 py-2 text-sm font-medium transition-colors",
                    selectedSize === size
                      ? "border-black bg-black text-white"
                      : inStock
                        ? "border-gray-300 hover:border-gray-500"
                        : "cursor-not-allowed border-gray-200 text-gray-300 line-through"
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedVariant && selectedVariant.stock > 0 && (
        <p className="text-sm text-green-600">
          {selectedVariant.stock} in stock
        </p>
      )}
      {selectedVariant && selectedVariant.stock === 0 && (
        <p className="text-sm text-red-600">Out of stock</p>
      )}
    </div>
  );
}
