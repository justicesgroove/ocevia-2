import { Plus } from "lucide-react"
import type { Faq as Q } from "@/config/details"
import { Frame, Badge } from "@/components/frame"
import { Reveal, RevealText } from "@/components/reveal"

export function Faq({ eyebrow, title, items, group }: { eyebrow: string; title: string; items: Q[]; group: string }) {
  return (
    <Frame innerClassName="grid lg:grid-cols-[1fr_1.5fr]">
      <div className="px-5 py-14 sm:px-10 md:py-20 lg:border-r lg:border-dashed">
        <Badge>{eyebrow}</Badge>
        <h2 className="mt-7 max-w-sm text-balance text-3xl font-medium leading-[1.12] tracking-[-0.04em] md:text-[2.4rem]"><RevealText>{title}</RevealText></h2>
      </div>
      <div className="divide-y divide-dashed border-t lg:border-t-0">
        {items.map((it, i) => (
          <Reveal key={it.q} delay={i * 60}>
            <details name={group} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 text-[15px] font-medium transition-colors hover:text-brand sm:px-10 [&::-webkit-details-marker]:hidden">
                {it.q}<Plus aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-xl px-5 pb-6 text-[15px] leading-relaxed text-muted-foreground sm:px-10">{it.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </Frame>
  )
}
