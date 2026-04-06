"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Mail, Lock, User, Store, MapPin } from "lucide-react";
import Link from "next/link";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import { US_STATES } from "@/lib/constants";

type RoleChoice = "BUYER" | "VENDOR";

const stateOptions = Object.entries(US_STATES).map(([value, label]) => ({
  value,
  label,
}));

export default function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<RoleChoice>("BUYER");

  const [storeName, setStoreName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country] = useState("US");

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};

    if (!name.trim()) errs.name = "Name is required";
    if (!email.trim()) errs.email = "Email is required";
    if (!password) errs.password = "Password is required";
    else if (password.length < 8)
      errs.password = "Password must be at least 8 characters";
    if (password !== confirmPassword)
      errs.confirmPassword = "Passwords do not match";

    if (role === "VENDOR") {
      if (!storeName.trim()) errs.storeName = "Store name is required";
      if (!city.trim()) errs.city = "City is required";
      if (!state) errs.state = "State is required";
    }

    return errs;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    try {
      const body: Record<string, string> = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      };

      if (role === "VENDOR") {
        body.storeName = storeName.trim();
        body.city = city.trim();
        body.state = state;
        body.country = country;
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409) {
          toast.error("An account with this email already exists");
        } else if (data.details) {
          const fieldErrors: Record<string, string> = {};
          for (const [key, messages] of Object.entries(data.details)) {
            fieldErrors[key] = (messages as string[])[0];
          }
          setErrors(fieldErrors);
          toast.error("Please fix the errors below");
        } else {
          toast.error(data.error || "Registration failed");
        }
        return;
      }

      const signInResult = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (signInResult?.error) {
        toast.error("Account created but could not sign in. Please log in.");
        router.push("/login");
      } else {
        toast.success("Welcome to Apparel Blvd!");
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-lg">
      <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-black">
            Create Your Account
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Join the Apparel Blvd marketplace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Role Toggle */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
              I want to...
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("BUYER")}
                className={`rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all ${
                  role === "BUYER"
                    ? "border-black bg-black text-white"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400"
                }`}
              >
                Shop Fashion
              </button>
              <button
                type="button"
                onClick={() => setRole("VENDOR")}
                className={`rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all ${
                  role === "VENDOR"
                    ? "border-black bg-black text-white"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400"
                }`}
              >
                Sell Fashion
              </button>
            </div>
          </div>

          {/* Name */}
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-neutral-400" />
            <Input
              label="Full Name"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              className="pl-10"
              autoComplete="name"
            />
          </div>

          {/* Email */}
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-neutral-400" />
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              className="pl-10"
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-neutral-400" />
              <Input
                label="Password"
                type="password"
                placeholder="Min 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                className="pl-10"
                autoComplete="new-password"
              />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-neutral-400" />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={errors.confirmPassword}
                className="pl-10"
                autoComplete="new-password"
              />
            </div>
          </div>

          {/* Vendor Fields */}
          {role === "VENDOR" && (
            <div className="space-y-5 rounded-xl border border-neutral-200 bg-neutral-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Store Details
              </p>

              <div className="relative">
                <Store className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-neutral-400" />
                <Input
                  label="Store Name"
                  placeholder="My Fashion Store"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  error={errors.storeName}
                  className="pl-10"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-neutral-400" />
                  <Input
                    label="City"
                    placeholder="Los Angeles"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    error={errors.city}
                    className="pl-10"
                  />
                </div>

                <Select
                  label="State"
                  options={stateOptions}
                  placeholder="Select state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  error={errors.state}
                />
              </div>

              <Input label="Country" value="United States" disabled />
            </div>
          )}

          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
          >
            {role === "VENDOR" ? "Apply as Vendor" : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-black underline underline-offset-4 hover:text-neutral-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
