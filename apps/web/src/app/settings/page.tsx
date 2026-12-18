"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function SettingsPage() {
  return (
    <AppShell title="Settings" breadcrumb="System / Settings">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Organization & Access Control</CardTitle>
            <Badge variant="success">RBAC Enforced</Badge>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600">
            <p>Organization: <strong className="text-slate-900">Acme Enterprise</strong></p>
            <p>Active Roles: Sales Rep, Sales Manager, Marketing User, Support User, CRM Admin</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>External Integrations (Sandbox)</CardTitle>
            <Badge variant="primary">Configured</Badge>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600">
            <p>Email & Calendar Sandbox: <strong className="text-emerald-700">Connected</strong></p>
            <p>Telephony Webhook: <strong className="text-emerald-700">Active (HMAC Verified)</strong></p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
