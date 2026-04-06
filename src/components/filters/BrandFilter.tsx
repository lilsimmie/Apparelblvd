"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { getInitials } from "@/lib/utils";

interface VendorData {
  storeName: string;
  slug: string;
  logo: string | null;
}

export default function BrandFilter({ vendors }: { vendors: VendorData[] }) {
  const [search, setSearch] = useState("");

  const filtered = vendors.filter((v) =>
    v.storeName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search brands..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
        />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {filtered.map((v) => (
          <Link
            key={v.slug}
            href={`/vendors/${v.slug}`}
            className="group flex flex-col items-center rounded-lg border border-gray-200 p-4 transition-all hover:border-black hover:shadow-md"
          >
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-gray-900 text-sm font-bold text-white">
              {v.logo ? (
                <img
                  src={v.logo}
                  alt={v.storeName}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                getInitials(v.storeName)
              )}
            </div>
            <span className="text-center text-sm font-medium text-gray-700 group-hover:text-black">
              {v.storeName}
            </span>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full py-8 text-center text-sm text-gray-500">
            No brands found matching &ldquo;{search}&rdquo;
          </p>
        )}
      </div>
    </div>
  );
}
