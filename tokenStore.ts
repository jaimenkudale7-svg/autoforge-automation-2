import fs from "fs";
import path from "path";
import crypto from "crypto";

// Minimal encrypted-at-rest token store for a single-tenant internal tool.
// For multi-user/production use, replace this with a real database table
// (one row per user/integration) using the same encrypt/decrypt helpers.

const STORE_PATH = path.join(process.cwd(), ".tokens.enc.json");

function getKey(): Buffer {
  const hex = process.env.TOKEN_ENCRYPTION_KEY;
  if (!hex) {
    throw new Error(
      "TOKEN_ENCRYPTION_KEY is not set. Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
    );
  }
  return Buffer.from(hex, "hex");
}

function encrypt(text: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);
  const enc = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString("base64");
}

function decrypt(payload: string): string {
  const buf = Buffer.from(payload, "base64");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const enc = buf.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
}

interface StoredTokens {
  [integrationId: string]: string; // encrypted JSON blob
}

function readStore(): StoredTokens {
  if (!fs.existsSync(STORE_PATH)) return {};
  return JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
}

function writeStore(data: StoredTokens) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), { mode: 0o600 });
}

export function saveTokens(integrationId: string, tokens: Record<string, unknown>) {
  const store = readStore();
  store[integrationId] = encrypt(JSON.stringify(tokens));
  writeStore(store);
}

export function loadTokens<T = Record<string, unknown>>(integrationId: string): T | null {
  const store = readStore();
  const blob = store[integrationId];
  if (!blob) return null;
  return JSON.parse(decrypt(blob)) as T;
}

export function clearTokens(integrationId: string) {
  const store = readStore();
  delete store[integrationId];
  writeStore(store);
}
