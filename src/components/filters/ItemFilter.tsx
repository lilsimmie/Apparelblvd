"use client";

import Link from "next/link";
import { Shirt } from "lucide-react";

export default function ItemFilter({
  categories,
}: {
  categories: { name: string; slug: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {categories.map((cat) => (
        <Link
          key={cat.slug}
          href={`/categories/${cat.slug}`}
          className="group flex flex-col items-center rounded-lg border border-gray-200 p-4 transition-all hover:border-black hover:shadow-md"
        >
          <Shirt className="mb-2 h-8 w-8 text-gray-400 group-hover:text-black" />
          <span className="text-sm font-medium text-gray-700 group-hover:text-black">
            {cat.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
