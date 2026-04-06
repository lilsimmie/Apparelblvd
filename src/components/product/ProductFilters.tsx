"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { GENDER_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface Props {
  categories: { name: string; slug: string }[];
  vendors: { storeName: string; slug: string }[];
  states: string[];
}

export default function ProductFilters({
  categories,
  vendors,
  states,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") || "";
  const activeGender = searchParams.get("gender") || "";
  const activeVendor = searchParams.get("vendor") || "";
  const activeState = searchParams.get("state") || "";
  const sortBy = searchParams.get("sort") || "";

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  const clearAll = () => router.push("/products");

  const hasFilters =
    activeCategory || activeGender || activeVendor || activeState;

  return (
    <div className="space-y-6">
      {hasFilters && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-black"
        >
          <X className="h-3 w-3" /> Clear all filters
        </button>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-900">
          Category
        </h3>
        <div className="space-y-1">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() =>
                setParam(
                  "category",
                  activeCategory === cat.slug ? "" : cat.slug
                )
              }
              className={cn(
                "block w-full rounded px-2 py-1.5 text-left text-sm transition-colors",
                activeCategory === cat.slug
                  ? "bg-black text-white"
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-900">
          Gender
        </h3>
        <div className="space-y-1">
          <button
            onClick={() => setParam("gender", "")}
            className={cn(
              "block w-full rounded px-2 py-1.5 text-left text-sm transition-colors",
              !activeGender
                ? "bg-black text-white"
                : "text-gray-600 hover:bg-gray-100"
            )}
          >
            All
          </button>
          {Object.entries(GENDER_LABELS).map(([key, label]) => (
            <button
              key={key}
              onClick={() =>
                setParam("gender", activeGender === key ? "" : key)
              }
              className={cn(
                "block w-full rounded px-2 py-1.5 text-left text-sm transition-colors",
                activeGender === key
                  ? "bg-black text-white"
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {states.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-900">
            Location
          </h3>
          <div className="max-h-40 space-y-1 overflow-y-auto">
            {states.map((state) => (
              <button
                key={state}
                onClick={() =>
                  setParam("state", activeState === state ? "" : state)
                }
                className={cn(
                  "block w-full rounded px-2 py-1.5 text-left text-sm transition-colors",
                  activeState === state
                    ? "bg-black text-white"
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                {state}
              </button>
            ))}
          </div>
        </div>
      )}

      {vendors.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-900">
            Brand
          </h3>
          <div className="max-h-40 space-y-1 overflow-y-auto">
            {vendors.map((v) => (
              <button
                key={v.slug}
                onClick={() =>
                  setParam("vendor", activeVendor === v.slug ? "" : v.slug)
                }
                className={cn(
                  "block w-full rounded px-2 py-1.5 text-left text-sm transition-colors",
                  activeVendor === v.slug
                    ? "bg-black text-white"
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                {v.storeName}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-900">
          Sort
        </h3>
        <select
          value={sortBy}
          onChange={(e) => setParam("sort", e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A-Z</option>
        </select>
      </div>
    </div>
  );
}
