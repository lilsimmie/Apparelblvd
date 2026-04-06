import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils";

interface PriceTagProps {
  price: number;
  compareAt?: number | null;
  className?: string;
}

export default function PriceTag({ price, compareAt, className }: PriceTagProps) {
  const isOnSale = compareAt != null && compareAt > price;
  const discount = isOnSale
    ? Math.round(((compareAt - price) / compareAt) * 100)
    : 0;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span
        className={cn(
          "text-lg font-bold",
          isOnSale ? "text-red-600" : "text-black"
        )}
      >
        {formatPrice(price)}
      </span>

      {isOnSale && (
        <>
          <span className="text-sm text-neutral-400 line-through">
            {formatPrice(compareAt)}
          </span>
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
            -{discount}%
          </span>
        </>
      )}
    </div>
  );
}
