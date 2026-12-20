import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto"
import { env } from "./env"

const key = () => createHash("sha256").update(`ocevia-seal:${env.authSecret()}`).digest()

/** Encrypts a secret (like a customer's Roblox API key) before it is stored. */
export function seal(text: string): string {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv)
  const ct = Buffer.concat([c.update(text, "utf8"), c.final()])
  return [iv, c.getAuthTag(), ct].map(b => b.toString("base64url")).join(".")
}
export function unseal(blob: string): string | null {
  try {
    const [iv, tag, ct] = blob.split(".").map(s => Buffer.from(s, "base64url"))
    const d = createDecipheriv("aes-256-gcm", key(), iv); d.setAuthTag(tag)
    return Buffer.concat([d.update(ct), d.final()]).toString("utf8")
  } catch { return null }
}
