import type { Product, ProductImage, ProductVariant, Vendor, Category, Order, OrderItem } from "@prisma/client";

export type ProductWithDetails = Product & {
  images: ProductImage[];
  variants: ProductVariant[];
  vendor: Pick<Vendor, "id" | "storeName" | "slug" | "logo" | "city" | "state">;
  category: Pick<Category, "id" | "name" | "slug">;
};

export type ProductCardData = Pick<Product, "id" | "name" | "slug" | "price" | "compareAt" | "gender"> & {
  images: Pick<ProductImage, "url" | "alt">[];
  vendor: Pick<Vendor, "storeName" | "slug" | "city" | "state">;
  category: Pick<Category, "name" | "slug">;
};

export type VendorWithProducts = Vendor & {
  products: ProductCardData[];
  _count: { products: number };
};

export type OrderWithItems = Order & {
  items: (OrderItem & {
    product: Pick<Product, "name" | "slug">;
    variant: Pick<ProductVariant, "size" | "color">;
  })[];
};

export type CartItemWithDetails = {
  id: string;
  quantity: number;
  variant: ProductVariant & {
    product: Product & {
      images: Pick<ProductImage, "url" | "alt">[];
      vendor: Pick<Vendor, "storeName" | "slug">;
    };
  };
};

export interface SearchParams {
  q?: string;
  category?: string;
  gender?: string;
  vendor?: string;
  state?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
}
