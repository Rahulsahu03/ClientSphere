"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const REP_PERFORMANCE = [
  { rep: "Sarah Jenkins", dealsWon: 8, revenue: "$420,000", winRate: "34%" },
  { rep: "David Chen", dealsWon: 6, revenue: "$315,000", winRate: "29%" },
  { rep: "Rahul Mehta", dealsWon: 5, revenue: "$280,000", winRate: "31%" },
];

export default function ReportsPage() {
  return (
    <AppShell title="Reports & Analytics" breadcrumb="Intelligence / Reports">
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-slate-500">Lead Conversion Rate</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">24.8%</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-slate-500">Avg. Sales Cycle</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">26 days</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-slate-500">Sales Velocity</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">$14,780 / day</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Representative Performance</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Representative</TableHead>
                <TableHead>Deals Won</TableHead>
                <TableHead>Closed Revenue</TableHead>
                <TableHead>Win Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {REP_PERFORMANCE.map((r) => (
                <TableRow key={r.rep}>
                  <TableCell className="font-medium text-slate-900">{r.rep}</TableCell>
                  <TableCell>{r.dealsWon}</TableCell>
                  <TableCell className="font-semibold text-slate-900">{r.revenue}</TableCell>
                  <TableCell>{r.winRate}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </AppShell>
  );
}
