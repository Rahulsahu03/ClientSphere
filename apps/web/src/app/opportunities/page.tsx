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

const OPPORTUNITIES = [
  {
    id: "1",
    title: "Northstar Fleet Automation Suite",
    company: "Northstar Logistics",
    stage: "Proposal",
    revenue: "$145,000",
    probability: "50%",
    closeDate: "2027-01-18",
    team: ["David Chen", "Sarah Jenkins"],
  },
  {
    id: "2",
    title: "Vertex Clinical Data Platform",
    company: "Vertex Health",
    stage: "Negotiation",
    revenue: "$280,000",
    probability: "75%",
    closeDate: "2027-01-05",
    team: ["Sarah Jenkins", "Rahul Mehta"],
  },
];

export default function OpportunitiesPage() {
  return (
    <AppShell title="Opportunities" breadcrumb="CRM / Opportunities">
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Opportunity</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Expected Revenue</TableHead>
              <TableHead>Probability</TableHead>
              <TableHead>Close Date</TableHead>
              <TableHead>Collaborators</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {OPPORTUNITIES.map((opp) => (
              <TableRow key={opp.id}>
                <TableCell className="font-medium text-slate-900">
                  {opp.title}
                </TableCell>
                <TableCell>{opp.company}</TableCell>
                <TableCell>
                  <Badge variant="primary">{opp.stage}</Badge>
                </TableCell>
                <TableCell className="font-semibold text-slate-900">
                  {opp.revenue}
                </TableCell>
                <TableCell>{opp.probability}</TableCell>
                <TableCell className="text-xs text-slate-600">
                  {opp.closeDate}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {opp.team.map((member) => (
                      <Badge key={member} variant="outline">
                        {member}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
