/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils"
import type { Sender } from "@/lib/notifications"

/** Roblox picture with the Discord picture tucked into its corner, like the team cards. */
export function SenderAvatars({ sender, className }: { sender: Pick<Sender, "name" | "discordAvatar" | "robloxAvatar">; className?: string }) {
  const letter = sender.name.slice(0, 1).toUpperCase()
  return (
    <span className={cn("relative inline-block size-11 shrink-0", className)}>
      {sender.robloxAvatar
        ? <img src={sender.robloxAvatar} alt="" className="size-full rounded-xl bg-muted object-cover" />
        : sender.discordAvatar
          ? <img src={sender.discordAvatar} alt="" className="size-full rounded-xl bg-muted object-cover" />
          : <span className="grid size-full place-items-center rounded-xl bg-muted text-sm font-semibold">{letter}</span>}
      {sender.robloxAvatar && sender.discordAvatar && (
        <img src={sender.discordAvatar} alt="" className="absolute -bottom-1 -right-1 size-[45%] rounded-full border-2 border-popover bg-muted object-cover" />
      )}
    </span>
  )
}

export function ago(t: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - t) / 1000))
  if (s < 60) return "just now"
  const m = Math.round(s / 60); if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60); if (h < 24) return `${h}h ago`
  const d = Math.round(h / 24); if (d < 30) return `${d}d ago`
  return new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
}
