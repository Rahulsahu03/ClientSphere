"use client";

import * as React from "react";
import { Workflow, Play } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const RULES = [
  {
    id: "r1",
    name: "High-Score Inbound Lead Routing",
    trigger: "LEAD_SCORE_UPDATED",
    condition: "score >= 80 AND source == 'INBOUND_WEB'",
    action: "ASSIGN_OWNER -> Enterprise West + CREATE_TASK (Follow-up 24h)",
    active: true,
    executions: 34,
  },
  {
    id: "r2",
    name: "Stale Opportunity Escalation",
    trigger: "OPPORTUNITY_STAGE_CHANGED",
    condition: "days_in_stage > 14",
    action: "SEND_NOTIFICATION -> Sales Manager",
    active: true,
    executions: 12,
  },
];

export default function AutomationPage() {
  return (
    <AppShell title="Workflow Automation" breadcrumb="Operations / Automation">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-600">
            Event-driven workflows with idempotency keys, bounded retries, and loop prevention.
          </p>
          <Button size="sm">
            <Workflow className="h-4 w-4" />
            <span>New Rule</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {RULES.map((rule) => (
            <Card key={rule.id}>
              <CardHeader>
                <CardTitle>{rule.name}</CardTitle>
                <Badge variant={rule.active ? "success" : "default"}>
                  {rule.active ? "Active" : "Paused"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-500">TRIGGER: </span>
                  <Badge variant="outline">{rule.trigger}</Badge>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">CONDITION: </span>
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">
                    {rule.condition}
                  </code>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">ACTION: </span>
                  <span className="text-slate-700">{rule.action}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-slate-500">
                    {rule.executions} executions logged
                  </span>
                  <Button size="sm" variant="outline">
                    <Play className="h-3 w-3" />
                    <span>Test Run</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
