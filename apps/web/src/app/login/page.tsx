"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DEMO_ROLES = [
  { label: "CRM Admin", email: "admin@clientsphere.demo" },
  { label: "Sales Manager", email: "manager@clientsphere.demo" },
  { label: "Sales Rep", email: "rep@clientsphere.demo" },
  { label: "Marketing", email: "marketing@clientsphere.demo" },
  { label: "Support", email: "support@clientsphere.demo" },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = React.useState<"login" | "register">("login");
  const [email, setEmail] = React.useState("admin@clientsphere.demo");
  const [password, setPassword] = React.useState("ClientSphere123!");
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [organizationName, setOrganizationName] = React.useState("");
  const [status, setStatus] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    setLoading(true);

    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
      const endpoint =
        mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register";
      const body =
        mode === "login"
          ? { email, password }
          : { organizationName, firstName, lastName, email, password };

      const res = await fetch(`${apiBase}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Authentication failed");
        setLoading(false);
        return;
      }

      if (json?.data?.accessToken) {
        localStorage.setItem("cs_access_token", json.data.accessToken);
        localStorage.setItem("cs_refresh_token", json.data.refreshToken || "");
        localStorage.setItem("cs_user", JSON.stringify(json.data.user || {}));
      }
      setStatus("Signed in successfully! Redirecting...");
      router.push("/");
    } catch {
      setError(
        `Could not reach the backend API (${apiBase || "same-origin /api"}). Check that the API is running and CORS_ORIGIN allows this domain.`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#1e3a5f] text-base font-bold text-white">
            CS
          </div>
          <h1 className="mt-3 text-xl font-semibold text-slate-900">
            ClientSphere Enterprise CRM
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {mode === "login"
              ? "Sign in to your organization workspace"
              : "Create a new organization workspace"}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {mode === "login" ? "Sign In" : "Create Account"}
            </CardTitle>
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError(null);
                setStatus(null);
              }}
              className="text-xs font-medium text-[#1e3a5f] hover:underline cursor-pointer"
            >
              {mode === "login"
                ? "Need an account? Register"
                : "Already have an account? Sign In"}
            </button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  <Input
                    label="Organization Name"
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="Acme Enterprise"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="First Name"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Rahul"
                    />
                    <Input
                      label="Last Name"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Mehta"
                    />
                  </div>
                </>
              )}

              <Input
                label="Work Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@clientsphere.demo"
              />
              <Input
                label="Password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />

              {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}
              {status && (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                  {status}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : mode === "login"
                  ? "Sign In"
                  : "Create Workspace"}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  localStorage.setItem(
                    "cs_user",
                    JSON.stringify({ email, role: "DEMO_USER" })
                  );
                  router.push("/");
                }}
              >
                Enter Demo Workspace (No DB Required)
              </Button>
            </form>

            <div className="mt-4 border-t border-slate-100 pt-3 space-y-2.5">
              <p className="text-[11px] font-medium text-slate-500 text-center">
                Quick-fill Demo Role (password: ClientSphere123!)
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {DEMO_ROLES.map((r) => (
                  <button
                    key={r.email}
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setEmail(r.email);
                      setPassword("ClientSphere123!");
                      setError(null);
                    }}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="text-center pt-1">
                <Link
                  href="/"
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  ← Back to Overview Dashboard
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
