"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { US_STATES } from "@/lib/constants";

const stateOptions = Object.entries(US_STATES).map(([value, label]) => ({
  value,
  label,
}));

export default function ShippingForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    shippingName: "",
    shippingAddress: "",
    shippingCity: "",
    shippingState: "",
    shippingZip: "",
  });

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(form).some((v) => !v.trim())) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to place order");
      }
      const order = await res.json();
      router.push(`/checkout/success?orderId=${order.id}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold">Shipping Information</h2>
      <Input
        label="Full Name"
        value={form.shippingName}
        onChange={(e) => update("shippingName", e.target.value)}
        required
      />
      <Input
        label="Address"
        value={form.shippingAddress}
        onChange={(e) => update("shippingAddress", e.target.value)}
        required
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="City"
          value={form.shippingCity}
          onChange={(e) => update("shippingCity", e.target.value)}
          required
        />
        <Select
          label="State"
          value={form.shippingState}
          onChange={(e) => update("shippingState", e.target.value)}
          options={stateOptions}
          required
        />
      </div>
      <Input
        label="ZIP Code"
        value={form.shippingZip}
        onChange={(e) => update("shippingZip", e.target.value)}
        required
      />
      <Button type="submit" loading={loading} className="w-full">
        Place Order
      </Button>
    </form>
  );
}
