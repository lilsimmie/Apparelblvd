"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Store,
  User,
  Tag,
  List,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Role = "BUYER" | "VENDOR" | "ADMIN";

interface SidebarLink {
  href: string;
  label: string;
  icon: React.ElementType;
}

const linksByRole: Record<Role, SidebarLink[]> = {
  BUYER: [
    { href: "/dashboard/orders", label: "Orders", icon: ShoppingCart },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
  VENDOR: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/products", label: "Products", icon: Package },
    { href: "/dashboard/orders", label: "Orders", icon: ShoppingCart },
    { href: "/dashboard/storefront", label: "Storefront", icon: Store },
  ],
  ADMIN: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/users", label: "Users", icon: Users },
    { href: "/dashboard/vendors", label: "Vendors", icon: Store },
    { href: "/dashboard/products", label: "Products", icon: Package },
    { href: "/dashboard/orders", label: "Orders", icon: ShoppingCart },
    { href: "/dashboard/categories", label: "Categories", icon: List },
  ],
};

interface DashboardSidebarProps {
  role: Role;
}

export default function DashboardSidebar({ role }: DashboardSidebarProps) {
  const pathname = usePathname();
  const links = linksByRole[role] || linksByRole.BUYER;

  return (
    <aside className="flex h-full w-64 flex-col border-r border-neutral-200 bg-white">
      <div className="border-b border-neutral-200 px-6 py-4">
        <Link href="/" className="text-lg font-extrabold tracking-tight text-black">
          APPAREL BLVD
        </Link>
        <p className="mt-0.5 text-xs font-medium uppercase tracking-wider text-neutral-400">
          {role} Dashboard
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {links.map((link) => {
          const isActive =
            link.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(link.href);

          const Icon = link.icon;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-black text-white"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-black"
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
