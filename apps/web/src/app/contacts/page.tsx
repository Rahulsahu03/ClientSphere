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

const CONTACTS = [
  {
    id: "1",
    name: "Claire Donovan",
    email: "claire.donovan@northstar-logistics.example.com",
    phone: "+1-415-555-0192",
    title: "VP of Operations",
    companies: ["Northstar Logistics", "Vertex Health (Advisor)"],
    owner: "David Chen",
  },
  {
    id: "2",
    name: "Arthur Pendelton",
    email: "arthur@vertexhealth.example.com",
    phone: "+1-617-555-0148",
    title: "Chief Information Officer",
    companies: ["Vertex Health"],
    owner: "Sarah Jenkins",
  },
];

export default function ContactsPage() {
  return (
    <AppShell title="Contacts" breadcrumb="CRM / Contacts">
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Contact</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Associated Companies</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Owner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CONTACTS.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <p className="font-medium text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.email}</p>
                </TableCell>
                <TableCell>{c.title}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    {c.companies.map((comp) => (
                      <Badge key={comp} variant="primary">
                        {comp}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-slate-600">{c.phone}</TableCell>
                <TableCell>{c.owner}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
