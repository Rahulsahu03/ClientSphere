"use client";

import * as React from "react";
import { Phone, Mail, Calendar, FileText } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const TIMELINE = [
  {
    id: "1",
    type: "CALL",
    subject: "Discovery call with Claire Donovan",
    detail: "Reviewed fleet telemetry requirements and Q1 rollout timeline.",
    owner: "David Chen",
    time: "Today, 2:15 PM",
  },
  {
    id: "2",
    type: "EMAIL",
    subject: "Sent security architecture whitepaper",
    detail: "Shared SOC2 & tenant isolation overview with Vertex Health.",
    owner: "Sarah Jenkins",
    time: "Today, 11:30 AM",
  },
  {
    id: "3",
    type: "MEETING",
    subject: "Executive sponsor alignment",
    detail: "Confirmed pricing tier and 30-day implementation milestones.",
    owner: "Rahul Mehta",
    time: "Yesterday, 4:00 PM",
  },
];

export default function ActivitiesPage() {
  return (
    <AppShell title="Activities" breadcrumb="Engagement / Activities">
      <Card>
        <CardContent className="divide-y divide-slate-200 p-0">
          {TIMELINE.map((item) => {
            const Icon =
              item.type === "CALL"
                ? Phone
                : item.type === "EMAIL"
                ? Mail
                : item.type === "MEETING"
                ? Calendar
                : FileText;

            return (
              <div key={item.id} className="flex items-start gap-4 p-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[#1e3a5f]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {item.subject}
                    </p>
                    <span className="text-xs text-slate-400">{item.time}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{item.detail}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant="outline">{item.type}</Badge>
                    <span className="text-xs text-slate-500">
                      Logged by {item.owner}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </AppShell>
  );
}
