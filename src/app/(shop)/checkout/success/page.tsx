import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const orderId = params.orderId;

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-500" />
      <h1 className="text-3xl font-bold text-gray-900">Order Placed!</h1>
      <p className="mt-2 text-gray-600">
        Thank you for your purchase. Your order has been confirmed.
      </p>
      {orderId && (
        <p className="mt-2 text-sm text-gray-500">
          Order ID: <span className="font-mono">{orderId}</span>
        </p>
      )}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/dashboard/buyer/orders"
          className="rounded-lg bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          View Orders
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
