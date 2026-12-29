import crypto from "crypto";

const AUTH_SECRET =
  process.env.AUTH_SECRET || "ics-dev-fallback-auth-secret-32-chars-min";
const SUBSCRIBER_SECRET =
  process.env.SUBSCRIBER_TOKEN_SECRET ||
  "ics-dev-fallback-sub-secret-32-chars-min";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function hashToken(rawToken: string): string {
  return crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(rawToken)
    .digest("hex");
}

export function generateRawToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export type SubscriberAction = "confirm" | "unsubscribe";

interface SubscriberTokenPayload {
  subId: string;
  email: string;
  action: SubscriberAction;
  exp: number;
}

export function signSubscriberToken(
  subId: string,
  email: string,
  action: SubscriberAction,
  ttlSeconds = 60 * 60 * 24 * 14
): string {
  const payload: SubscriberTokenPayload = {
    subId,
    email: email.toLowerCase(),
    action,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SUBSCRIBER_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySubscriberToken(
  token: string,
  expectedAction: SubscriberAction
): SubscriberTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", SUBSCRIBER_SECRET)
      .update(encoded)
      .digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SubscriberTokenPayload;

    if (payload.action !== expectedAction) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
