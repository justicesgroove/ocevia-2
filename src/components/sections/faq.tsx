import { Plus } from "lucide-react"
import type { Faq as Q } from "@/config/details"
import { Frame, SectionHeading, cell } from "@/components/frame"
import { Reveal } from "@/components/reveal"

export function Faq({ eyebrow, title, items, group }: { eyebrow: string; title: string; items: Q[]; group: string }) {
  return (
    <Frame innerClassName="max-w-[50rem]">
      <SectionHeading eyebrow={eyebrow} title={title} />
      <div className="space-y-3">
        {items.map((it, i) => (
          <Reveal key={it.q} delay={i * 50}>
            <details name={group} className={`${cell} group transition-colors open:border-white/15`}>
              <summary className="flex min-h-[4.5rem] cursor-pointer list-none items-center justify-between gap-6 px-6 py-4 text-base font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
                {it.q}<span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/[.06]"><Plus aria-hidden className="size-4 transition-transform duration-300 group-open:rotate-45" /></span>
              </summary>
              <p className="max-w-xl px-6 pb-6 leading-relaxed text-muted-foreground">{it.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </Frame>
  )
}
