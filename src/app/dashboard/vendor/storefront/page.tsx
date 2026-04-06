"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { US_STATES } from "@/lib/constants";

const stateOptions = Object.entries(US_STATES).map(([value, label]) => ({
  value,
  label,
}));

export default function StorefrontSettingsPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    storeName: "",
    description: "",
    city: "",
    state: "",
    country: "US",
    logo: "",
    banner: "",
  });

  useEffect(() => {
    if (!session?.user?.vendorId) return;
    fetch(`/api/vendors/${session.user.vendorId}`)
      .then((r) => r.json())
      .then((data) => {
        setForm({
          storeName: data.storeName || "",
          description: data.description || "",
          city: data.city || "",
          state: data.state || "",
          country: data.country || "US",
          logo: data.logo || "",
          banner: data.banner || "",
        });
      })
      .finally(() => setLoading(false));
  }, [session]);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/vendors/${session?.user?.vendorId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Storefront updated!");
    } catch {
      toast.error("Failed to update storefront");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Storefront Settings</h1>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <Input
          label="Store Name"
          value={form.storeName}
          onChange={(e) => update("storeName", e.target.value)}
          required
        />
        <textarea
          placeholder="Store description / bio"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
          rows={4}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="City"
            value={form.city}
            onChange={(e) => update("city", e.target.value)}
            required
          />
          <Select
            label="State"
            value={form.state}
            onChange={(e) => update("state", e.target.value)}
            options={stateOptions}
            required
          />
        </div>
        <Input
          label="Logo URL"
          value={form.logo}
          onChange={(e) => update("logo", e.target.value)}
          placeholder="Upload image or paste URL"
        />
        <Input
          label="Banner URL"
          value={form.banner}
          onChange={(e) => update("banner", e.target.value)}
          placeholder="Upload image or paste URL"
        />
        <Button type="submit" loading={saving}>
          Save Changes
        </Button>
      </form>
    </div>
  );
}
