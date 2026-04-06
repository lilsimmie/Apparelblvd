import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import type { ProductCardData } from "@/types";
import { MapPin } from "lucide-react";

interface StateData {
  state: string;
  products: ProductCardData[];
}

export default function TopByStateSection({ stateData }: { stateData: StateData[] }) {
  if (stateData.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="mb-6 text-2xl font-bold text-gray-900">
        Top Selling by State
      </h2>
      <div className="space-y-8">
        {stateData.map(({ state, products }) => (
          <div key={state}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                <MapPin className="h-4 w-4" />
                {state}
              </h3>
              <Link
                href={`/products?state=${encodeURIComponent(state)}`}
                className="text-sm text-gray-500 hover:text-black"
              >
                See all from {state}
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {products.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
