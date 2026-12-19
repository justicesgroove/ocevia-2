import type { Metadata } from "next"
import Link from "next/link"
import { unstable_cache } from "next/cache"
import { ChevronRight } from "lucide-react"
import { site } from "@/config/site"
import { teamPage, teams } from "@/config/team"
import { Badge, CellGrid, Frame, cell } from "@/components/frame"
import { Reveal, RevealText } from "@/components/reveal"
import { TeamCard } from "@/components/team-card"
import { listMembers } from "@/lib/store"
import { ClosingCta } from "@/components/sections/closing-cta"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: `Team · ${site.name}`, description: teamPage.description }
// Refreshes within 5 minutes on its own, and instantly when an admin saves a change.
export const revalidate = 300

const load = unstable_cache(async () => { try { return await listMembers() } catch { return [] } }, ["team-members"], { tags: ["team"], revalidate: 300 })
const rise = "animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-700 motion-reduce:animate-none"

export default async function TeamPage() {
  const all = await load()
  const groups = teams.map(t => ({ ...t, people: all.filter(m => m.team === t.id) })).filter(g => g.people.length)
  return (
    <>
      <Frame innerClassName="relative isolate overflow-hidden px-5 pb-14 pt-10 sm:px-10 md:pb-20 md:pt-14">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(55%_110%_at_100%_0%,var(--primary)_0%,transparent_70%)]" />
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <Link href="/" className="flex min-h-9 items-center hover:text-foreground">Home</Link><ChevronRight aria-hidden className="size-3.5" /><span>Company</span>
        </nav>
        <div className={cn(rise, "mt-10 md:mt-14")}><Badge>{teamPage.eyebrow}</Badge></div>
        <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <h1 className="text-balance text-4xl font-medium leading-[1.08] tracking-[-0.045em] md:text-6xl"><RevealText>{teamPage.title}</RevealText></h1>
          <p className={cn(rise, "delay-200 max-w-md text-pretty leading-relaxed text-muted-foreground")}>{teamPage.description}</p>
        </div>
      </Frame>

      {groups.length === 0 && (
        <Frame innerClassName="px-5 py-24 text-center text-muted-foreground sm:px-10">{teamPage.empty}</Frame>
      )}

      {groups.map(g => {
        const n = g.people.length
        return (
          <Frame key={g.id}>
            <div className="flex flex-col gap-2 px-5 py-10 sm:px-10 md:flex-row md:items-end md:justify-between md:py-12">
              <h2 className="text-2xl font-medium tracking-[-0.035em] md:text-3xl"><RevealText>{g.label}</RevealText></h2>
              <p className="max-w-md text-sm text-muted-foreground md:text-right">{g.description}</p>
            </div>
            <CellGrid className="md:grid-cols-2 lg:grid-cols-3">
              {g.people.map((m, i) => (
                <Reveal key={m.id} delay={(i % 3) * 70} className={cell}><TeamCard m={m} /></Reveal>
              ))}
              {/* fillers keep the dashed grid complete on the last row */}
              {Array.from({ length: (3 - (n % 3)) % 3 }, (_, i) => <div key={`l${i}`} aria-hidden className={cn(cell, "hidden lg:block")} />)}
              {n % 2 === 1 && <div aria-hidden className={cn(cell, "hidden md:block lg:hidden")} />}
            </CellGrid>
          </Frame>
        )
      })}
      <ClosingCta />
    </>
  )
}
