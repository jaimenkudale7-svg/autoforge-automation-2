"use client";

import { useState } from "react";
import Header from "@/components/Header";
import TaskForm from "@/components/TaskForm";
import StatusPanel from "@/components/StatusPanel";
import IntegrationsPanel from "@/components/IntegrationsPanel";
import { PlannedAction, TaskLog, TaskStatus } from "@/types";

export default function Home() {
  const [status, setStatus] = useState<TaskStatus>("idle");
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [result, setResult] = useState<string>();
  const [error, setError] = useState<string>();
  const [pendingAction, setPendingAction] = useState<(PlannedAction & { id: string }) | null>(null);

  async function runTask(goal: string) {
    setStatus("running");
    setLogs([]);
    setResult(undefined);
    setError(undefined);
    setPendingAction(null);

    const resp = await fetch("/api/task", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal }),
    });
    const data = await resp.json();
    setLogs(data.logs || []);

    if (data.status === "waiting_confirmation") {
      setStatus("waiting_confirmation");
      setPendingAction(data.pendingAction);
    } else if (data.status === "success") {
      setStatus("success");
      setResult(data.result);
    } else {
      setStatus("error");
      setError(data.error || "Task failed");
    }
  }

  async function confirmPending() {
    if (!pendingAction) return;
    setStatus("running");
    const resp = await fetch("/api/task", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmedAction: pendingAction }),
    });
    const data = await resp.json();
    setLogs((prev) => [...prev, ...(data.logs || [])]);
    setPendingAction(null);
    if (data.status === "success") {
      setStatus("success");
      setResult(data.result);
    } else {
      setStatus("error");
      setError(data.error || "Task failed");
    }
  }

  function cancelPending() {
    setPendingAction(null);
    setStatus("idle");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-6 py-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-1">New Task</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Describe what you want automated. Destructive actions (sending, posting) always require confirmation.
            </p>
            <TaskForm onSubmit={runTask} isRunning={status === "running"} />
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <StatusPanel
              status={status}
              logs={logs}
              result={result}
              error={error}
              pendingAction={pendingAction}
              onConfirm={confirmPending}
              onCancel={cancelPending}
            />
          </div>
        </div>

        <IntegrationsPanel />

        <div className="p-4 rounded-lg bg-secondary/40 border border-border text-sm text-muted-foreground">
          <strong className="text-foreground">How auth works here:</strong> Gmail connects via a real Google OAuth
          consent screen — you approve scopes once, tokens are stored encrypted. Slack connects via a bot token your
          company creates in Slack's app settings. Nothing here ever asks a person for their password or a 2FA /
          authenticator code, and it never will — that is a deliberate design constraint, not a missing feature.
        </div>
      </main>
    </div>
  );
}
