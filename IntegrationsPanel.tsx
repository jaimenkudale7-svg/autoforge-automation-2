"use client";

import { useEffect, useState } from "react";
import { IntegrationState } from "@/types";

export default function IntegrationsPanel() {
  const [integrations, setIntegrations] = useState<IntegrationState[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/integrations/status")
      .then((r) => r.json())
      .then((d) => setIntegrations(d.integrations || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h2 className="text-lg font-semibold mb-1">Integrations</h2>
      <p className="text-sm text-muted-foreground mb-5">
        Each connection is a real OAuth grant or an API key your company generates — never a personal password or one-time code.
      </p>

      {loading && <p className="text-sm text-muted-foreground">Loading…</p>}

      <div className="space-y-3">
        {integrations.map((i) => (
          <div
            key={i.id}
            className="flex items-center justify-between px-4 py-3 rounded-lg bg-secondary/50 border border-border"
          >
            <div>
              <div className="font-medium text-sm">{i.label}</div>
              <div className="text-xs text-muted-foreground">
                {i.authMethod === "oauth" ? "OAuth 2.0" : "API / bot token (set in .env.local)"}
              </div>
            </div>
            {i.connected ? (
              <span className="text-xs font-medium text-green-400 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/30">
                Connected
              </span>
            ) : i.connectUrl ? (
              <a
                href={i.connectUrl}
                className="text-xs font-medium px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Connect
              </a>
            ) : (
              <span className="text-xs font-medium text-yellow-400 px-2 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30">
                Not configured
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
