/* eslint-disable @next/next/no-img-element */
import { badges as catalog } from "@/config/team"
import { icon } from "@/components/icons"
import { DiscordIcon, RobloxIcon } from "@/components/brand-icons"
import type { Member } from "@/lib/types"

const initials = (s: string) => s.slice(0, 2).toUpperCase()
const link = "inline-flex size-9 items-center justify-center rounded-full border bg-white/[.04] text-muted-foreground transition-colors hover:border-brand/40 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function Avatar({ m, size = "lg" }: { m: Member; size?: "sm" | "lg" }) {
  const big = size === "lg"
  return (
    <div className={big ? "relative size-[4.5rem] shrink-0" : "relative size-11 shrink-0"}>
      {m.roblox.avatar
        ? <img src={m.roblox.avatar} alt="" loading="lazy" className={`size-full object-cover bg-muted ${big ? "rounded-2xl" : "rounded-xl"}`} />
        : <span className={`flex size-full items-center justify-center bg-muted text-sm font-medium text-muted-foreground ${big ? "rounded-2xl" : "rounded-xl"}`}>{initials(m.roblox.displayName)}</span>}
      {m.discord.avatar && (
        <img src={m.discord.avatar} alt="" loading="lazy" className={`absolute rounded-full border-2 border-surface object-cover bg-muted ${big ? "-bottom-1.5 -right-1.5 size-7" : "-bottom-1 -right-1 size-5"}`} />
      )}
    </div>
  )
}

export function Badges({ ids }: { ids: string[] }) {
  const list = ids.map(id => catalog.find(b => b.id === id)).filter((b): b is (typeof catalog)[number] => !!b)
  if (!list.length) return null
  return (
    <ul className="flex flex-wrap gap-1.5">
      {list.map(b => {
        const I = icon(b.icon)
        return (
          <li key={b.id} className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] leading-none text-muted-foreground" style={{ borderColor: `${b.tone}33`, background: `${b.tone}12` }}>
            <I aria-hidden className="size-3" style={{ color: b.tone }} />{b.label}
          </li>
        )
      })}
    </ul>
  )
}

export function TeamCard({ m }: { m: Member }) {
  return (
    <article className="group flex h-full flex-col gap-5 rounded-3xl p-6 transition-colors hover:bg-[var(--cell-hover)] sm:p-7">
      <div className="flex items-start gap-4">
        <Avatar m={m} />
        <div className="min-w-0 flex-1 pt-1">
          <h3 className="truncate text-lg font-bold tracking-[-0.03em]">{m.roblox.displayName}</h3>
          <p className="mt-0.5 truncate text-[13px] text-muted-foreground">@{m.discord.username}</p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <a href={`https://www.roblox.com/users/${m.roblox.id}/profile`} target="_blank" rel="noopener noreferrer" aria-label={`${m.roblox.displayName} on Roblox`} className={link}><RobloxIcon className="size-4" /></a>
          {m.discord.id && <a href={`https://discord.com/users/${m.discord.id}`} target="_blank" rel="noopener noreferrer" aria-label={`${m.roblox.displayName} on Discord`} className={link}><DiscordIcon className="size-4" /></a>}
        </div>
      </div>
      <Badges ids={m.badges} />
      {m.description && <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{m.description}</p>}
    </article>
  )
}
