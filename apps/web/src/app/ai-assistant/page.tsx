"use client";

import * as React from "react";
import { Sparkles, Send } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: string[];
}

export default function AiAssistantPage() {
  const [query, setQuery] = React.useState("");
  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: "m1",
      role: "assistant",
      content:
        "Hello! I am the ClientSphere AI Assistant. Ask me to summarize leads, explain opportunity status, or suggest next follow-up actions. All answers are grounded in your authorized CRM records.",
      citations: ["SYSTEM:POLICY_V1"],
    },
  ]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    const userMsg: Message = {
      id: String(Date.now()),
      role: "user",
      content: query.trim(),
    };
    const reply: Message = {
      id: String(Date.now() + 1),
      role: "assistant",
      content:
        "[AI Suggestion — Not Verified Fact] Based on your authorized pipeline, prioritize 'Northstar Fleet Automation Suite' ($145,000, Proposal stage) and complete the overdue security questionnaire task.",
      citations: ["OPPORTUNITY:Northstar Fleet Automation Suite", "TASK:Security Questionnaire"],
    };
    setMessages((prev) => [...prev, userMsg, reply]);
    setQuery("");
  }

  return (
    <AppShell title="AI Assistant" breadcrumb="Intelligence / AI Assistant">
      <Card className="flex h-[calc(100vh-11rem)] flex-col">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#1e3a5f]" />
            <CardTitle>Contextual Sales Assistant</CardTitle>
          </div>
          <Badge variant="outline">Provider: Deterministic Mock / OpenAI-Compatible</Badge>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col justify-between gap-4 overflow-hidden p-5">
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-lg border p-3.5 text-sm ${
                  m.role === "user"
                    ? "ml-auto max-w-xl border-[#1e3a5f] bg-[#1e3a5f] text-white"
                    : "mr-auto max-w-2xl border-slate-200 bg-slate-50 text-slate-800"
                }`}
              >
                <p>{m.content}</p>
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.citations.map((c) => (
                      <Badge key={c} variant="outline">
                        Source: {c}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-200 pt-3">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about leads, deals, or next best actions..."
            />
            <Button type="submit">
              <Send className="h-4 w-4" />
              <span>Send</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
