import crypto from "crypto";

/**
 * Generates a high-entropy URL-safe random token for private client review links.
 * Store only its SHA-256 hash in the database; return the raw token once to the admin.
 */
export function generateReviewToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}
