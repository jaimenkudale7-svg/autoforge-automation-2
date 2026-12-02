"use client";

import { useState } from "react";

interface TaskFormProps {
  onSubmit: (goal: string) => void;
  isRunning: boolean;
}

export default function TaskForm({ onSubmit, isRunning }: TaskFormProps) {
  const [goal, setGoal] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;
    onSubmit(goal.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Task / Goal</label>
        <textarea
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder='Examples: "List my 5 most recent emails" · "Post a reminder to #sales about Friday's call" · "Read the last 10 messages in #support"'
          className="w-full h-28 px-4 py-3 rounded-lg bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none text-sm"
          disabled={isRunning}
          required
        />
      </div>

      <button
        type="submit"
        disabled={isRunning || !goal.trim()}
        className="w-full py-3 px-4 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isRunning ? "Running…" : "Run task"}
      </button>
    </form>
  );
}
