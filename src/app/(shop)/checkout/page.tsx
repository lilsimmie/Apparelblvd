"use client";

import { useCart } from "@/hooks/useCart";
import ShippingForm from "@/components/checkout/ShippingForm";
import CartSummary from "@/components/cart/CartSummary";
import Spinner from "@/components/ui/Spinner";
import Link from "next/link";

export default function CheckoutPage() {
  const { items, isLoading, totalItems, totalPrice } = useCart();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Nothing to checkout</h1>
        <Link href="/products" className="mt-4 inline-block text-sm text-gray-500 hover:text-black">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Checkout</h1>
      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="flex-1">
          <ShippingForm />
        </div>
        <aside className="w-full lg:w-80">
          <CartSummary totalPrice={totalPrice} totalItems={totalItems} />
        </aside>
      </div>
    </div>
  );
}
