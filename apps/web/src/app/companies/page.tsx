"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const COMPANIES = [
  {
    id: "1",
    name: "Northstar Logistics",
    industry: "Supply Chain",
    location: "San Francisco, CA",
    employees: 450,
    contactsCount: 4,
    opportunitiesCount: 2,
    owner: "David Chen",
  },
  {
    id: "2",
    name: "Vertex Health",
    industry: "Healthcare Tech",
    location: "Boston, MA",
    employees: 1200,
    contactsCount: 7,
    opportunitiesCount: 3,
    owner: "Sarah Jenkins",
  },
];

export default function CompaniesPage() {
  return (
    <AppShell title="Companies" breadcrumb="CRM / Companies">
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Industry</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Employees</TableHead>
              <TableHead>Relationships</TableHead>
              <TableHead>Owner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {COMPANIES.map((co) => (
              <TableRow key={co.id}>
                <TableCell className="font-medium text-slate-900">
                  {co.name}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{co.industry}</Badge>
                </TableCell>
                <TableCell>{co.location}</TableCell>
                <TableCell>{co.employees.toLocaleString()}</TableCell>
                <TableCell className="text-xs text-slate-600">
                  {co.contactsCount} contacts · {co.opportunitiesCount} deals
                </TableCell>
                <TableCell>{co.owner}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
