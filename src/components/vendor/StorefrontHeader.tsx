import { MapPin } from "lucide-react";
import { getInitials } from "@/lib/utils";

interface Props {
  vendor: {
    storeName: string;
    logo: string | null;
    banner: string | null;
    city: string;
    state: string;
    description: string | null;
  };
}

export default function StorefrontHeader({ vendor }: Props) {
  return (
    <div>
      <div
        className="relative h-48 bg-gradient-to-r from-gray-900 to-gray-700 sm:h-64"
        style={
          vendor.banner
            ? {
                backgroundImage: `url(${vendor.banner})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        <div className="absolute inset-0 bg-black/30" />
      </div>
      <div className="mx-auto max-w-6xl px-4">
        <div className="relative -mt-12 flex items-end gap-4 sm:-mt-16">
          <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-xl border-4 border-white bg-gray-900 text-2xl font-bold text-white shadow-lg sm:h-32 sm:w-32">
            {vendor.logo ? (
              <img
                src={vendor.logo}
                alt={vendor.storeName}
                className="h-full w-full rounded-lg object-cover"
              />
            ) : (
              getInitials(vendor.storeName)
            )}
          </div>
          <div className="pb-2">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {vendor.storeName}
            </h1>
            <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
              <MapPin className="h-4 w-4" />
              {vendor.city}, {vendor.state}
            </p>
          </div>
        </div>
        {vendor.description && (
          <p className="mt-4 max-w-2xl text-gray-600">{vendor.description}</p>
        )}
      </div>
    </div>
  );
}
