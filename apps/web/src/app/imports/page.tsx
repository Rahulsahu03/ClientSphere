"use client";

import * as React from "react";
import { Upload, CheckCircle2, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const STEPS = [
  "1. Upload CSV",
  "2. Preview & Map",
  "3. Validate & Duplicates",
  "4. Import Summary",
];

export default function ImportsPage() {
  const [step, setStep] = React.useState(0);

  return (
    <AppShell title="CSV Imports" breadcrumb="Operations / Imports">
      <div className="space-y-6">
        {/* Stepper */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((label, idx) => (
            <div
              key={label}
              className={`rounded-md border px-3 py-2.5 text-xs font-medium ${
                idx === step
                  ? "border-[#1e3a5f] bg-[#1e3a5f] text-white"
                  : idx < step
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{STEPS[step]}</CardTitle>
            <Badge variant="primary">Retry-Safe Pipeline</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === 0 && (
              <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                <Upload className="h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-800">
                  Drop your CSV file here, or use sample leads.csv
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Supports Leads, Contacts, and Companies up to 1,000 rows per batch.
                </p>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-2 text-sm text-slate-700">
                <p className="font-medium">Column Mapping Preview</p>
                <div className="grid grid-cols-2 gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div>CSV: <code>first_name</code> → <strong>firstName</strong></div>
                  <div>CSV: <code>last_name</code> → <strong>lastName</strong></div>
                  <div>CSV: <code>work_email</code> → <strong>email</strong></div>
                  <div>CSV: <code>organization</code> → <strong>companyName</strong></div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>42 valid records ready to import</span>
                </div>
                <div className="flex items-center gap-2 text-amber-700">
                  <AlertTriangle className="h-4 w-4" />
                  <span>3 duplicate candidates detected (email match) — queued for merge review</span>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-2 text-sm text-slate-700">
                <p className="font-semibold text-emerald-800">
                  Import Completed Successfully
                </p>
                <p className="text-xs text-slate-500">
                  42 records created, 3 duplicates flagged, 0 silent drops.
                </p>
              </div>
            )}

            <div className="flex justify-between pt-4 border-t border-slate-100">
              <Button
                variant="outline"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                Back
              </Button>
              <Button
                onClick={() =>
                  setStep((s) => (s < STEPS.length - 1 ? s + 1 : 0))
                }
              >
                {step < STEPS.length - 1 ? "Continue" : "Start New Import"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
