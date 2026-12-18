"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ForecastingPage() {
  return (
    <AppShell title="Revenue Forecasting" breadcrumb="Intelligence / Forecasting">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Q1 Revenue Forecast Summary</CardTitle>
            <Badge variant="primary">Weighted Pipeline Model</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Total Open Pipeline</p>
                <p className="text-2xl font-semibold text-slate-900">$1,420,000</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Weighted Forecast</p>
                <p className="text-2xl font-semibold text-teal-700">$784,500</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Committed Best Case</p>
                <p className="text-2xl font-semibold text-[#1e3a5f]">$960,000</p>
              </div>
            </div>
            <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              Formula: Weighted Forecast = Σ (Expected Revenue × Stage Probability). Computed by the FastAPI Intelligence Service.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
