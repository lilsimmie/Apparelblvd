import Link from "next/link";
import { getInitials } from "@/lib/utils";
import { MapPin, TrendingUp } from "lucide-react";

interface StoreData {
  id: string;
  storeName: string;
  slug: string;
  logo: string | null;
  city: string;
  state: string;
  salesCount: number;
}

export default function TopStoresSection({ stores }: { stores: StoreData[] }) {
  if (stores.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="mb-6 text-2xl font-bold text-gray-900">
        Top Stores This Week
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {stores.map((store) => (
          <Link
            key={store.id}
            href={`/vendors/${store.slug}`}
            className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-black hover:shadow-md"
          >
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm font-bold text-white">
              {store.logo ? (
                <img
                  src={store.logo}
                  alt={store.storeName}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                getInitials(store.storeName)
              )}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-gray-900 group-hover:text-black">
                {store.storeName}
              </h3>
              <p className="flex items-center gap-1 text-xs text-gray-500">
                <MapPin className="h-3 w-3" />
                {store.city}, {store.state}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-green-600">
                <TrendingUp className="h-3 w-3" />
                {store.salesCount} sales this week
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
