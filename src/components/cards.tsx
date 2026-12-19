import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { PageData } from "@/config/site"
import { icon } from "@/components/icons"
import { Reveal } from "@/components/reveal"
import { CellGrid, IconTile, cell } from "@/components/frame"
import { cn } from "@/lib/utils"

type Card = Extract<PageData, { kind: "cards" }>["cards"][number]

export function CardGrid({ cards, iconName }: { cards: Card[]; iconName: string }) {
  const I = icon(iconName)
  return (
    <CellGrid className={cn("md:grid-cols-2", cards.length !== 4 && "lg:grid-cols-3")}>
      {cards.map((c, i) => {
        const body = (<>
          <Reveal delay={(i % 3) * 80} className="flex h-full min-h-60 flex-col p-7 sm:p-8">
            <div className="flex items-start justify-between">
              <IconTile><I aria-hidden /></IconTile>
              {c.href && <ArrowUpRight aria-hidden className="size-5 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />}
            </div>
            <h2 className="mt-auto pt-10 text-xl font-bold tracking-[-0.03em]">{c.title}</h2>
            <p className="mt-2.5 leading-relaxed text-muted-foreground">{c.description}</p>
            {c.meta && <p className="mt-5 font-mono text-xs text-muted-foreground/70">{c.meta}</p>}
          </Reveal>
        </>)
        return c.href
          ? <Link key={c.title + i} href={c.href} className={cn(cell, "group relative transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-[var(--cell-hover)]")}>{body}</Link>
          : <div key={c.title + i} className={cn(cell, "group relative")}>{body}</div>
      })}
    </CellGrid>
  )
}
