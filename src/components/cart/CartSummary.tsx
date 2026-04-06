import Link from "next/link";
import { formatPrice } from "@/lib/utils";

export default function CartSummary({
  totalPrice,
  totalItems,
}: {
  totalPrice: number;
  totalItems: number;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
      <h3 className="text-lg font-semibold text-gray-900">Order Summary</h3>
      <div className="mt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Items ({totalItems})</span>
          <span>{formatPrice(totalPrice)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Shipping</span>
          <span className="text-green-600">Free</span>
        </div>
        <div className="border-t pt-2">
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
        </div>
      </div>
      <Link
        href="/checkout"
        className="mt-4 block w-full rounded-lg bg-black py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-gray-800"
      >
        Proceed to Checkout
      </Link>
    </div>
  );
}
