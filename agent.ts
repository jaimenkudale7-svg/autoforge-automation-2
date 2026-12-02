import { PlannedAction, TaskLog } from "@/types";
import * as gmail from "./integrations/gmail";
import * as slack from "./integrations/slack";

type LogFn = (type: TaskLog["type"], message: string) => void;

/**
 * Very small rule-based planner. Swap this for an LLM-based planner later if
 * you want free-text goals to map to more flexible action sequences — the
 * important structural rule to keep is: any action that sends, posts, or
 * modifies something comes back as a PlannedAction with destructive: true,
 * and executeAction() is never called for it until the caller has confirmed.
 */
export function planAction(goal: string): PlannedAction | { error: string } {
  const g = goal.toLowerCase();

  // --- Gmail ---
  if (g.includes("email") || g.includes("gmail") || g.includes("inbox")) {
    const sendMatch = g.match(/send .*email to ([^\s,]+@[^\s,]+)/);
    if (sendMatch) {
      return {
        integration: "gmail",
        action: "send_email",
        params: { to: sendMatch[1], subject: "Message from AutoForge", body: goal },
        destructive: true,
        summary: `Send an email to ${sendMatch[1]}`,
      };
    }
    return {
      integration: "gmail",
      action: "list_emails",
      params: {},
      destructive: false,
      summary: "List recent emails",
    };
  }

  // --- Slack ---
  if (g.includes("slack") || g.includes("channel") || g.includes("post")) {
    const channelMatch = g.match(/#?([a-z0-9_-]+)/i);
    const channel = channelMatch ? channelMatch[1] : "general";
    if (g.includes("post") || g.includes("send") || g.includes("message")) {
      return {
        integration: "slack",
        action: "post_message",
        params: { channel, text: goal },
        destructive: true,
        summary: `Post a message to #${channel}`,
      };
    }
    return {
      integration: "slack",
      action: "read_channel",
      params: { channel },
      destructive: false,
      summary: `Read recent messages in #${channel}`,
    };
  }

  return { error: "I couldn't match this goal to a connected integration (Gmail or Slack). Try rephrasing, or add a new integration in lib/integrations/." };
}

export async function executeAction(action: PlannedAction, log: LogFn): Promise<string> {
  log("status", `Running: ${action.summary}`);

  switch (action.integration) {
    case "gmail": {
      if (!gmail.isConnected()) throw new Error("Gmail is not connected yet. Go to Integrations and connect it.");
      if (action.action === "list_emails") return gmail.listRecentEmails(5);
      if (action.action === "send_email")
        return gmail.sendEmail(action.params.to, action.params.subject, action.params.body);
      break;
    }
    case "slack": {
      if (!slack.isConnected()) throw new Error("Slack is not connected yet. Add SLACK_BOT_TOKEN in .env.local.");
      if (action.action === "read_channel") return slack.readChannelHistory(action.params.channel);
      if (action.action === "post_message") return slack.postMessage(action.params.channel, action.params.text);
      break;
    }
  }
  throw new Error(`Unsupported action: ${action.integration}.${action.action}`);
}
