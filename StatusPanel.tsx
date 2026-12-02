"use client";

import { PlannedAction, TaskLog, TaskStatus } from "@/types";
import { cn } from "@/lib/utils";

interface StatusPanelProps {
  status: TaskStatus;
  logs: TaskLog[];
  result?: string;
  error?: string;
  pendingAction?: (PlannedAction & { id: string }) | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const statusConfig: Record<TaskStatus, { label: string; color: string }> = {
  idle: { label: "Ready", color: "text-muted-foreground" },
  running: { label: "Running", color: "text-blue-400" },
  waiting_confirmation: { label: "Waiting for confirmation", color: "text-yellow-400" },
  success: { label: "Completed", color: "text-green-400" },
  error: { label: "Error", color: "text-red-400" },
};

export default function StatusPanel({
  status,
  logs,
  result,
  error,
  pendingAction,
  onConfirm,
  onCancel,
}: StatusPanelProps) {
  const config = statusConfig[status];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-medium">Execution Log</h2>
        <div className={cn("text-sm font-medium", config.color)}>{config.label}</div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-2 min-h-[260px] max-h-[380px]">
        {logs.length === 0 && (
          <p className="text-sm text-muted-foreground py-8 text-center">No activity yet. Submit a task to begin.</p>
        )}
        {logs.map((log) => (
          <div
            key={log.id}
            className={cn(
              "text-sm px-3 py-2 rounded-md border",
              log.type === "error" && "bg-red-500/10 border-red-500/30 text-red-300",
              log.type === "success" && "bg-green-500/10 border-green-500/30 text-green-300",
              log.type === "warning" && "bg-yellow-500/10 border-yellow-500/30 text-yellow-300",
              log.type === "status" && "bg-blue-500/10 border-blue-500/30 text-blue-300",
              log.type === "info" && "bg-secondary border-border text-muted-foreground"
            )}
          >
            <span className="text-xs opacity-60 mr-2">{new Date(log.timestamp).toLocaleTimeString()}</span>
            {log.message}
          </div>
        ))}
      </div>

      {pendingAction && (
        <div className="mt-4 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
          <p className="text-sm font-medium mb-1">Confirmation needed</p>
          <p className="text-sm text-muted-foreground mb-3">
            This will <strong>{pendingAction.summary.toLowerCase()}</strong>. Confirm to proceed.
          </p>
          <div className="flex gap-2">
            <button
              onClick={onConfirm}
              className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
            >
              Confirm &amp; run
            </button>
            <button
              onClick={onCancel}
              className="px-3 py-1.5 rounded-md bg-secondary text-sm font-medium hover:bg-secondary/80"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {(result || error) && (
        <div className="mt-4 pt-4 border-t border-border">
          <h3 className="text-sm font-medium mb-2">{error ? "Error" : "Result"}</h3>
          <pre className="text-xs bg-secondary p-3 rounded-lg overflow-x-auto whitespace-pre-wrap">
            {error || result}
          </pre>
        </div>
      )}
    </div>
  );
}
