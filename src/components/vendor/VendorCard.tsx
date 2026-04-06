import Link from "next/link";
import { MapPin, Package } from "lucide-react";
import { getInitials } from "@/lib/utils";

interface Props {
  vendor: {
    storeName: string;
    slug: string;
    logo: string | null;
    city: string;
    state: string;
    productCount: number;
  };
}

export default function VendorCard({ vendor }: Props) {
  return (
    <Link
      href={`/vendors/${vendor.slug}`}
      className="group flex flex-col items-center rounded-xl border border-gray-200 bg-white p-6 text-center transition-all hover:border-black hover:shadow-md"
    >
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gray-900 text-lg font-bold text-white">
        {vendor.logo ? (
          <img
            src={vendor.logo}
            alt={vendor.storeName}
            className="h-full w-full rounded-full object-cover"
          />
        ) : (
          getInitials(vendor.storeName)
        )}
      </div>
      <h3 className="font-semibold text-gray-900 group-hover:text-black">
        {vendor.storeName}
      </h3>
      <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
        <MapPin className="h-3 w-3" />
        {vendor.city}, {vendor.state}
      </p>
      <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
        <Package className="h-3 w-3" />
        {vendor.productCount} products
      </p>
    </Link>
  );
}
