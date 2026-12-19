import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { PageData } from "@/config/site"
import { icon } from "@/components/icons"
import { Reveal } from "@/components/reveal"
import { CellGrid, cell } from "@/components/frame"
import { cn } from "@/lib/utils"

type Card = Extract<PageData, { kind: "cards" }>["cards"][number]

export function CardGrid({ cards, iconName }: { cards: Card[]; iconName: string }) {
  const I = icon(iconName)
  return (
    <CellGrid className={cn("md:grid-cols-2", cards.length !== 4 && "lg:grid-cols-3")}>
      {cards.map((c, i) => {
        const body = (<>
          {c.href && <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-brand transition-transform duration-500 group-hover:scale-x-100" />}
          <Reveal delay={(i % 3) * 80} className="flex h-full min-h-60 flex-col px-5 py-9 sm:px-10">
            <div className="flex items-start justify-between">
              <span className="grid size-10 place-items-center rounded-lg border text-brand transition-colors duration-300 group-hover:border-brand/40 group-hover:bg-primary"><I aria-hidden className="size-[18px]" /></span>
              {c.href && <ArrowUpRight aria-hidden className="size-4 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />}
            </div>
            <h2 className="mt-auto pt-10 text-[17px] font-medium tracking-tight">{c.title}</h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{c.description}</p>
            {c.meta && <p className="mt-5 text-[13px] text-muted-foreground/70">{c.meta}</p>}
          </Reveal>
        </>)
        return c.href
          ? <Link key={c.title + i} href={c.href} className={cn(cell, "group relative transition-colors duration-300 hover:bg-[var(--cell-hover)]")}>{body}</Link>
          : <div key={c.title + i} className={cn(cell, "group relative")}>{body}</div>
      })}
    </CellGrid>
  )
}
