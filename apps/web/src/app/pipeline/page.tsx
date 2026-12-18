"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type StageName = "New" | "Qualification" | "Proposal" | "Negotiation" | "Won" | "Lost";

interface DealCard {
  id: string;
  title: string;
  company: string;
  value: number;
  owner: string;
  closeDate: string;
  stage: StageName;
}

const STAGES: StageName[] = [
  "New",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Won",
  "Lost",
];

const INITIAL_DEALS: DealCard[] = [
  {
    id: "d1",
    title: "BluePeak Core CRM",
    company: "BluePeak FinTech",
    value: 65000,
    owner: "David Chen",
    closeDate: "2027-02-01",
    stage: "New",
  },
  {
    id: "d2",
    title: "Solaris AI Analytics",
    company: "Solaris AI",
    value: 92000,
    owner: "Sarah Jenkins",
    closeDate: "2027-01-25",
    stage: "Qualification",
  },
  {
    id: "d3",
    title: "Northstar Fleet Suite",
    company: "Northstar Logistics",
    value: 145000,
    owner: "David Chen",
    closeDate: "2027-01-18",
    stage: "Proposal",
  },
  {
    id: "d4",
    title: "Vertex Clinical Platform",
    company: "Vertex Health",
    value: 280000,
    owner: "Rahul Mehta",
    closeDate: "2027-01-05",
    stage: "Negotiation",
  },
];

export default function PipelinePage() {
  const [deals, setDeals] = React.useState<DealCard[]>(INITIAL_DEALS);

  function moveDeal(id: string, direction: "prev" | "next") {
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const idx = STAGES.indexOf(d.stage);
        const nextIdx = direction === "next" ? idx + 1 : idx - 1;
        if (nextIdx < 0 || nextIdx >= STAGES.length) return d;
        return { ...d, stage: STAGES[nextIdx] };
      })
    );
  }

  return (
    <AppShell title="Sales Pipeline" breadcrumb="CRM / Sales Pipeline">
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage);
          const totalValue = stageDeals.reduce((sum, d) => sum + d.value, 0);

          return (
            <div
              key={stage}
              className="flex w-72 shrink-0 flex-col rounded-lg border border-slate-200 bg-slate-100/70"
            >
              <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3.5 py-3 rounded-t-lg">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {stage}{" "}
                    <span className="text-slate-400">({stageDeals.length})</span>
                  </p>
                  <p className="text-[11px] font-medium text-teal-700">
                    ${totalValue.toLocaleString()}
                  </p>
                </div>
                <Badge variant="outline">{stageDeals.length}</Badge>
              </div>

              <div className="flex-1 space-y-2.5 p-2.5">
                {stageDeals.map((deal) => (
                  <div
                    key={deal.id}
                    className="rounded-md border border-slate-200 bg-white p-3 shadow-xs space-y-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {deal.title}
                      </p>
                      <p className="text-xs text-slate-500">{deal.company}</p>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1e3a5f]">
                        ${deal.value.toLocaleString()}
                      </span>
                      <span className="text-slate-400">{deal.closeDate}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                      <span className="text-[11px] text-slate-500">
                        {deal.owner}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-[11px]"
                          disabled={STAGES.indexOf(deal.stage) === 0}
                          onClick={() => moveDeal(deal.id, "prev")}
                        >
                          ←
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-[11px]"
                          disabled={
                            STAGES.indexOf(deal.stage) === STAGES.length - 1
                          }
                          onClick={() => moveDeal(deal.id, "next")}
                        >
                          →
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
