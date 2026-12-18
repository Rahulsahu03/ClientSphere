import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const KPI_STRIP = [
  { label: "Total Leads", value: "1,284", delta: "+12.4% vs last mo" },
  { label: "Open Opportunities", value: "86", delta: "$1.42M pipeline" },
  { label: "Won Revenue (MTD)", value: "$384,500", delta: "28.4% win rate" },
  { label: "Upcoming Follow-ups", value: "19", delta: "4 due today" },
];

const PIPELINE_STAGES = [
  { stage: "New", count: 24, value: "$240,000", pct: 45 },
  { stage: "Qualification", count: 19, value: "$310,000", pct: 60 },
  { stage: "Proposal", count: 16, value: "$420,000", pct: 75 },
  { stage: "Negotiation", count: 11, value: "$295,000", pct: 55 },
  { stage: "Won", count: 16, value: "$384,500", pct: 80 },
];

const RECENT_ACTIVITIES = [
  {
    id: "1",
    type: "Call",
    subject: "Discovery call with Acme Corp",
    owner: "Sarah Jenkins",
    time: "25m ago",
    status: "Completed",
  },
  {
    id: "2",
    type: "Email",
    subject: "Proposal sent to Northstar Logistics",
    owner: "David Chen",
    time: "1h ago",
    status: "Sent",
  },
  {
    id: "3",
    type: "Meeting",
    subject: "Security review with Vertex Health",
    owner: "Rahul Mehta",
    time: "3h ago",
    status: "Scheduled",
  },
  {
    id: "4",
    type: "Follow-up",
    subject: "Contract redlines — BluePeak FinTech",
    owner: "Sarah Jenkins",
    time: "Yesterday",
    status: "Pending",
  },
];

export default function OverviewPage() {
  return (
    <AppShell title="Overview" breadcrumb="Workspace">
      <div className="space-y-6">
        {/* Compact Enterprise Summary Strip */}
        <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white shadow-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {KPI_STRIP.map((kpi) => (
            <div key={kpi.label} className="px-5 py-4">
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-teal-700">{kpi.delta}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Pipeline Stage Breakdown */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Pipeline by Stage</CardTitle>
              <Badge variant="primary">Demo Preview</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {PIPELINE_STAGES.map((item) => (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {item.stage}{" "}
                      <span className="text-slate-400">({item.count})</span>
                    </span>
                    <span className="font-semibold text-slate-900">
                      {item.value}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#1e3a5f]"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Activities Table */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
              <span className="text-xs text-slate-500">Last 24 hours</span>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">When</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RECENT_ACTIVITIES.map((act) => (
                  <TableRow key={act.id}>
                    <TableCell>
                      <Badge variant="outline">{act.type}</Badge>
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">
                      {act.subject}
                    </TableCell>
                    <TableCell>{act.owner}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          act.status === "Completed"
                            ? "success"
                            : act.status === "Pending"
                            ? "warning"
                            : "default"
                        }
                      >
                        {act.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs text-slate-500">
                      {act.time}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
