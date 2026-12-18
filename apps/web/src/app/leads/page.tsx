"use client";

import * as React from "react";
import { Plus, Search } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface LeadRow {
  id: string;
  name: string;
  email: string;
  company: string;
  source: string;
  status: "NEW" | "CONTACTED" | "QUALIFIED" | "UNQUALIFIED" | "CONVERTED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  score: number;
  owner: string;
}

const INITIAL_LEADS: LeadRow[] = [
  {
    id: "1",
    name: "Liam O'Connor",
    email: "liam@bluepeak.example.com",
    company: "BluePeak FinTech",
    source: "Inbound Web",
    status: "QUALIFIED",
    priority: "HIGH",
    score: 84,
    owner: "David Chen",
  },
  {
    id: "2",
    name: "Priya Nair",
    email: "priya@solaris-ai.example.com",
    company: "Solaris AI",
    source: "Partner Referral",
    status: "NEW",
    priority: "MEDIUM",
    score: 62,
    owner: "Sarah Jenkins",
  },
  {
    id: "3",
    name: "Marcus Thorne",
    email: "m.thorne@apexcloud.example.com",
    company: "Apex Cloud Systems",
    source: "Outbound",
    status: "CONTACTED",
    priority: "URGENT",
    score: 91,
    owner: "Rahul Mehta",
  },
];

export default function LeadsPage() {
  const [leads, setLeads] = React.useState<LeadRow[]>(INITIAL_LEADS);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const [newName, setNewName] = React.useState("");
  const [newEmail, setNewEmail] = React.useState("");
  const [newCompany, setNewCompany] = React.useState("");

  const filtered = leads.filter((l) => {
    const matchesSearch =
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase()) ||
      l.company.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  function handleCreateLead(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    setLeads((prev) => [
      {
        id: String(Date.now()),
        name: newName.trim(),
        email: newEmail.trim(),
        company: newCompany.trim() || "Independent",
        source: "Manual Entry",
        status: "NEW",
        priority: "MEDIUM",
        score: 50,
        owner: "Rahul Mehta",
      },
      ...prev,
    ]);
    setNewName("");
    setNewEmail("");
    setNewCompany("");
    setDialogOpen(false);
  }

  return (
    <AppShell title="Leads" breadcrumb="CRM / Leads">
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search leads..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <div className="w-44">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { label: "All Statuses", value: "ALL" },
                  { label: "New", value: "NEW" },
                  { label: "Contacted", value: "CONTACTED" },
                  { label: "Qualified", value: "QUALIFIED" },
                ]}
              />
            </div>
          </div>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>New Lead</span>
          </Button>
        </div>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <p className="font-medium text-slate-900">{lead.name}</p>
                    <p className="text-xs text-slate-500">{lead.email}</p>
                  </TableCell>
                  <TableCell>{lead.company}</TableCell>
                  <TableCell className="text-xs text-slate-600">
                    {lead.source}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        lead.status === "QUALIFIED"
                          ? "success"
                          : lead.status === "NEW"
                          ? "primary"
                          : "default"
                      }
                    >
                      {lead.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        lead.priority === "URGENT" || lead.priority === "HIGH"
                          ? "warning"
                          : "outline"
                      }
                    >
                      {lead.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold text-slate-900">
                    {lead.score}
                  </TableCell>
                  <TableCell>{lead.owner}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Create New Lead"
        description="Add a prospective lead to your organization pipeline."
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Elena Rostova"
          />
          <Input
            label="Work Email"
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="elena@company.com"
          />
          <Input
            label="Company"
            value={newCompany}
            onChange={(e) => setNewCompany(e.target.value)}
            placeholder="e.g. Acme Corp"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create Lead</Button>
          </div>
        </form>
      </Dialog>
    </AppShell>
  );
}
