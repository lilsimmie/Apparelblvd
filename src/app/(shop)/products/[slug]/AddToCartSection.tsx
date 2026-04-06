"use client";

import { useState } from "react";
import VariantSelector from "@/components/product/VariantSelector";
import Button from "@/components/ui/Button";
import { useCart } from "@/hooks/useCart";
import { ShoppingBag } from "lucide-react";

interface Variant {
  id: string;
  size: string;
  color: string;
  stock: number;
  sku: string;
}

export default function AddToCartSection({
  variants,
}: {
  variants: Variant[];
}) {
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    variants.find((v) => v.stock > 0) || null
  );
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addItem.mutate({ variantId: selectedVariant.id, quantity });
  };

  return (
    <div className="space-y-4 border-t pt-4">
      <VariantSelector
        variants={variants}
        selectedVariant={selectedVariant}
        onSelect={setSelectedVariant}
      />

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700">Qty:</label>
        <select
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value))}
          className="rounded-md border border-gray-300 px-2 py-1 text-sm"
        >
          {Array.from(
            { length: Math.min(selectedVariant?.stock || 1, 10) },
            (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            )
          )}
        </select>
      </div>

      <Button
        onClick={handleAddToCart}
        disabled={!selectedVariant || selectedVariant.stock === 0}
        loading={addItem.isPending}
        className="w-full"
      >
        <ShoppingBag className="mr-2 h-4 w-4" />
        Add to Cart
      </Button>
    </div>
  );
}
