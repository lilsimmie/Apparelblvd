"use client";

import { useEffect, useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { VENDOR_STATUS_COLORS } from "@/lib/constants";
import toast from "react-hot-toast";

interface Vendor {
  id: string;
  storeName: string;
  city: string;
  state: string;
  status: string;
  createdAt: string;
  user?: { name: string; email: string };
}

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVendors = () => {
    fetch("/api/vendors?includeAll=true")
      .then((r) => r.json())
      .then(setVendors)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchVendors(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/vendors/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(`Vendor ${status.toLowerCase()}`);
      fetchVendors();
    } else {
      toast.error("Failed to update");
    }
  };

  if (loading) return <div className="flex min-h-[40vh] items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Vendors</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="pb-2 font-medium">Store</th>
              <th className="pb-2 font-medium">Location</th>
              <th className="pb-2 font-medium">Status</th>
              <th className="pb-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v.id} className="border-b">
                <td className="py-3 font-medium">{v.storeName}</td>
                <td className="py-3 text-gray-500">{v.city}, {v.state}</td>
                <td className="py-3">
                  <Badge variant={v.status === "APPROVED" ? "success" : v.status === "SUSPENDED" ? "danger" : "warning"}>
                    {v.status}
                  </Badge>
                </td>
                <td className="py-3">
                  <div className="flex gap-2">
                    {v.status !== "APPROVED" && (
                      <Button size="sm" onClick={() => updateStatus(v.id, "APPROVED")}>Approve</Button>
                    )}
                    {v.status !== "SUSPENDED" && (
                      <Button size="sm" variant="danger" onClick={() => updateStatus(v.id, "SUSPENDED")}>Suspend</Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
