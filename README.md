# AutoForge — Internal Automation

A small internal tool for automating tasks across company-connected services
(Gmail, Slack) through real API keys and OAuth — not shared passwords.

## Why it's built this way

- **No password fields, anywhere.** Every integration authenticates with
  tokens your company generates once (an OAuth grant or a bot token), not a
  person's live credentials.
- **No 2FA / one-time-code fields, anywhere.** This is deliberate. A tool that
  asks someone to type in their authenticator or SMS code and feeds it into a
  login flow is the mechanism behind real-time account-takeover scams — so
  this app structurally has no such field, and you shouldn't add one.
- **Destructive actions require confirmation.** Anything that sends an email,
  posts a message, or otherwise changes data returns a "pending action" the
  UI shows the user before it actually runs.
- **Tokens are encrypted at rest** (`lib/tokenStore.ts`) using a key you
  control (`TOKEN_ENCRYPTION_KEY`), not stored in plaintext.

## Setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

1. **Gmail**: create an OAuth Client ID in the [Google Cloud Console](https://console.cloud.google.com/apis/credentials),
   enable the Gmail API, set the redirect URI to
   `http://localhost:3000/api/integrations/gmail/callback`. Put the client ID/secret
   in `.env.local`.
2. **Slack**: create an app at [api.slack.com/apps](https://api.slack.com/apps),
   add the `chat:write`, `channels:history`, `channels:read` bot scopes, install
   it to your workspace, and copy the Bot User OAuth Token into `SLACK_BOT_TOKEN`.
3. **Encryption key**: generate one with
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   and set it as `TOKEN_ENCRYPTION_KEY`.

Then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), connect Gmail from the
Integrations panel (you'll see a real Google consent screen), and try a task
like "list my recent emails" or "post a message to #general saying hi".

## Adding another integration

Add a new file in `lib/integrations/`, following `gmail.ts` or `slack.ts` as a
template: authenticate with an API key or OAuth token, expose a couple of
functions, then wire it into `planAction()` / `executeAction()` in
`lib/agent.ts`. Mark anything that sends, posts, deletes, or pays as
`destructive: true` so it goes through the confirmation step.

## Production notes

- `lib/tokenStore.ts` uses a single encrypted JSON file, fine for one
  user/company. For multiple users, swap it for a database table keyed by
  user ID, using the same encrypt/decrypt helpers.
- Put this behind your company's own authentication (SSO, etc.) before
  deploying anywhere reachable from outside your network — right now anyone
  who can reach the app can run tasks against your connected accounts.
- The planner in `lib/agent.ts` is intentionally simple keyword matching. If
  you want free-text goals handled more flexibly, replace it with an
  LLM-based planner, but keep the same rule: every action it proposes needs an
  explicit `destructive` flag and a human confirmation step before execution.
