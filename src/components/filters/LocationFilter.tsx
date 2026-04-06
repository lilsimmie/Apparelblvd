"use client";

import { useState } from "react";
import Link from "next/link";
import { Map, List, MapPin } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { US_STATES } from "@/lib/constants";

interface VendorData {
  storeName: string;
  slug: string;
  city: string;
  state: string;
}

export default function LocationFilter({ vendors }: { vendors: VendorData[] }) {
  const [view, setView] = useState<"map" | "list">("list");

  const vendorsByState: Record<string, VendorData[]> = {};
  vendors.forEach((v) => {
    if (!vendorsByState[v.state]) vendorsByState[v.state] = [];
    vendorsByState[v.state].push(v);
  });
  const sortedStates = Object.keys(vendorsByState).sort();

  return (
    <div>
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setView("map")}
          className={cn(
            "flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            view === "map"
              ? "bg-black text-white"
              : "border border-gray-300 text-gray-600 hover:bg-gray-50"
          )}
        >
          <Map className="h-4 w-4" /> Map
        </button>
        <button
          onClick={() => setView("list")}
          className={cn(
            "flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            view === "list"
              ? "bg-black text-white"
              : "border border-gray-300 text-gray-600 hover:bg-gray-50"
          )}
        >
          <List className="h-4 w-4" /> List
        </button>
      </div>

      {view === "map" ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {Object.entries(US_STATES).map(([abbr, name]) => {
            const count = vendorsByState[abbr]?.length || 0;
            return (
              <Link
                key={abbr}
                href={count > 0 ? `/products?state=${abbr}` : "#"}
                className={cn(
                  "rounded-lg border p-3 text-center text-sm transition-all",
                  count > 0
                    ? "border-gray-300 bg-gray-900 text-white hover:bg-black"
                    : "cursor-default border-gray-100 bg-gray-50 text-gray-300"
                )}
              >
                <div className="font-bold">{abbr}</div>
                {count > 0 && (
                  <div className="text-xs opacity-75">
                    {count} {count === 1 ? "brand" : "brands"}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          {sortedStates.map((state) => (
            <div key={state}>
              <h3 className="mb-2 flex items-center gap-1 font-semibold text-gray-900">
                <MapPin className="h-4 w-4" />
                {US_STATES[state] || state} ({vendorsByState[state].length})
              </h3>
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {vendorsByState[state].map((v) => (
                  <Link
                    key={v.slug}
                    href={`/vendors/${v.slug}`}
                    className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 transition-colors hover:border-black"
                  >
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white">
                      {getInitials(v.storeName)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {v.storeName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {v.city}, {v.state}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
