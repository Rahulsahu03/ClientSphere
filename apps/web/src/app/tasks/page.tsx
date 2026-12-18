"use client";

import * as React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const INITIAL_TASKS = [
  {
    id: "t1",
    title: "Send revised security questionnaire",
    related: "Northstar Fleet Automation Suite",
    priority: "HIGH",
    dueDate: "2026-12-17",
    overdue: true,
    status: "TODO",
    assignee: "David Chen",
  },
  {
    id: "t2",
    title: "Prepare Q1 renewal deck",
    related: "Vertex Clinical Data Platform",
    priority: "MEDIUM",
    dueDate: "2026-12-22",
    overdue: false,
    status: "IN_PROGRESS",
    assignee: "Sarah Jenkins",
  },
];

export default function TasksPage() {
  const [overdueOnly, setOverdueOnly] = React.useState(false);
  const [tasks, setTasks] = React.useState(INITIAL_TASKS);

  const visible = overdueOnly ? tasks.filter((t) => t.overdue) : tasks;

  function toggleComplete(id: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "COMPLETED" ? "TODO" : "COMPLETED" }
          : t
      )
    );
  }

  return (
    <AppShell title="Tasks" breadcrumb="Engagement / Tasks">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Button
            variant={overdueOnly ? "primary" : "outline"}
            size="sm"
            onClick={() => setOverdueOnly((v) => !v)}
          >
            {overdueOnly ? "Showing Overdue Only" : "Filter Overdue"}
          </Button>
        </div>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Related Record</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium text-slate-900">
                    {task.title}
                  </TableCell>
                  <TableCell className="text-xs text-slate-600">
                    {task.related}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={task.priority === "HIGH" ? "warning" : "outline"}
                    >
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        task.overdue ? "font-medium text-red-700" : "text-slate-600"
                      }
                    >
                      {task.dueDate}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        task.status === "COMPLETED" ? "success" : "default"
                      }
                    >
                      {task.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{task.assignee}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleComplete(task.id)}
                    >
                      {task.status === "COMPLETED" ? "Reopen" : "Complete"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </AppShell>
  );
}
