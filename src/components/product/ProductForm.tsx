"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { GENDER_LABELS } from "@/lib/constants";
import { Plus, Trash2 } from "lucide-react";

interface Category {
  id: string;
  name: string;
}

interface VariantRow {
  size: string;
  color: string;
  sku: string;
  stock: number;
  priceAdj: number;
}

interface Props {
  categories: Category[];
  initialData?: {
    id: string;
    name: string;
    description: string;
    categoryId: string;
    gender: string;
    price: number;
    compareAt: number | null;
    published: boolean;
    variants: VariantRow[];
    imageUrls: string[];
  };
}

export default function ProductForm({ categories, initialData }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    categoryId: initialData?.categoryId || "",
    gender: initialData?.gender || "UNISEX",
    price: initialData?.price?.toString() || "",
    compareAt: initialData?.compareAt?.toString() || "",
    published: initialData?.published ?? false,
  });
  const [variants, setVariants] = useState<VariantRow[]>(
    initialData?.variants || [
      { size: "S", color: "Black", sku: "", stock: 10, priceAdj: 0 },
    ]
  );
  const [imageUrls, setImageUrls] = useState<string[]>(
    initialData?.imageUrls || []
  );
  const [imageFile, setImageFile] = useState<File | null>(null);

  const update = (field: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const addVariant = () =>
    setVariants((prev) => [
      ...prev,
      { size: "", color: "", sku: "", stock: 0, priceAdj: 0 },
    ]);

  const updateVariant = (index: number, field: string, value: string | number) =>
    setVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );

  const removeVariant = (index: number) =>
    setVariants((prev) => prev.filter((_, i) => i !== index));

  const uploadImage = async () => {
    if (!imageFile) return;
    const formData = new FormData();
    formData.append("file", imageFile);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (res.ok) {
      const { url } = await res.json();
      setImageUrls((prev) => [...prev, url]);
      setImageFile(null);
      toast.success("Image uploaded");
    } else {
      toast.error("Upload failed");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const method = initialData ? "PUT" : "POST";
      const url = initialData
        ? `/api/products/${initialData.id}`
        : "/api/products";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: parseFloat(form.price),
          compareAt: form.compareAt ? parseFloat(form.compareAt) : null,
          variants,
          imageUrls,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save product");
      }
      toast.success(initialData ? "Product updated!" : "Product created!");
      router.push("/dashboard/vendor/products");
      router.refresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  };

  const genderOptions = Object.entries(GENDER_LABELS).map(([value, label]) => ({
    value,
    label,
  }));
  const categoryOptions = categories.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-4 rounded-lg border border-gray-200 p-6">
        <h3 className="font-semibold">Basic Info</h3>
        <Input
          label="Product Name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          required
        />
        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
          rows={4}
          required
        />
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Category"
            value={form.categoryId}
            onChange={(e) => update("categoryId", e.target.value)}
            options={categoryOptions}
            required
          />
          <Select
            label="Gender"
            value={form.gender}
            onChange={(e) => update("gender", e.target.value)}
            options={genderOptions}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Price ($)"
            type="number"
            step="0.01"
            value={form.price}
            onChange={(e) => update("price", e.target.value)}
            required
          />
          <Input
            label="Compare At ($)"
            type="number"
            step="0.01"
            value={form.compareAt}
            onChange={(e) => update("compareAt", e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => update("published", e.target.checked)}
            className="rounded"
          />
          Published (visible to customers)
        </label>
      </div>

      <div className="space-y-4 rounded-lg border border-gray-200 p-6">
        <h3 className="font-semibold">Images</h3>
        <div className="flex flex-wrap gap-2">
          {imageUrls.map((url, i) => (
            <div key={i} className="group relative h-20 w-20">
              <img
                src={url}
                alt=""
                className="h-full w-full rounded-md object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setImageUrls((prev) => prev.filter((_, idx) => idx !== i))
                }
                className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5 text-white opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="text-sm"
          />
          {imageFile && (
            <Button type="button" variant="secondary" size="sm" onClick={uploadImage}>
              Upload
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Variants</h3>
          <Button type="button" variant="secondary" size="sm" onClick={addVariant}>
            <Plus className="mr-1 h-3 w-3" /> Add Variant
          </Button>
        </div>
        {variants.map((v, i) => (
          <div key={i} className="flex items-end gap-2">
            <Input
              label="Size"
              value={v.size}
              onChange={(e) => updateVariant(i, "size", e.target.value)}
              className="flex-1"
              required
            />
            <Input
              label="Color"
              value={v.color}
              onChange={(e) => updateVariant(i, "color", e.target.value)}
              className="flex-1"
              required
            />
            <Input
              label="SKU"
              value={v.sku}
              onChange={(e) => updateVariant(i, "sku", e.target.value)}
              className="flex-1"
              required
            />
            <Input
              label="Stock"
              type="number"
              value={v.stock.toString()}
              onChange={(e) => updateVariant(i, "stock", parseInt(e.target.value) || 0)}
              className="w-20"
              required
            />
            <Input
              label="+/-$"
              type="number"
              step="0.01"
              value={v.priceAdj.toString()}
              onChange={(e) =>
                updateVariant(i, "priceAdj", parseFloat(e.target.value) || 0)
              }
              className="w-20"
            />
            {variants.length > 1 && (
              <button
                type="button"
                onClick={() => removeVariant(i)}
                className="mb-1 text-red-400 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <Button type="submit" loading={loading} className="w-full">
        {initialData ? "Update Product" : "Create Product"}
      </Button>
    </form>
  );
}
