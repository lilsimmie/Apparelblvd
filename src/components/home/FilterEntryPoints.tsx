import Link from "next/link";
import { Shirt, MapPin, Store } from "lucide-react";

const entries = [
  {
    title: "Shop by Item",
    description: "Browse shirts, pants, dresses, shoes & more",
    href: "/products",
    icon: Shirt,
  },
  {
    title: "Shop by Location",
    description: "Find brands near you or discover new cities",
    href: "/vendors?view=map",
    icon: MapPin,
  },
  {
    title: "Shop by Brand",
    description: "Explore independent fashion brands A-Z",
    href: "/vendors?view=list",
    icon: Store,
  },
];

export default function FilterEntryPoints() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid gap-6 sm:grid-cols-3">
        {entries.map((entry) => (
          <Link
            key={entry.title}
            href={entry.href}
            className="group flex flex-col items-center rounded-xl border border-gray-200 bg-white p-8 text-center transition-all hover:border-black hover:shadow-lg"
          >
            <entry.icon className="mb-4 h-10 w-10 text-gray-400 transition-colors group-hover:text-black" />
            <h3 className="text-lg font-semibold text-gray-900">
              {entry.title}
            </h3>
            <p className="mt-2 text-sm text-gray-500">{entry.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
