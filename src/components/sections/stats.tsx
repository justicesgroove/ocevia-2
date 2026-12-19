import { site } from "@/config/site"
import { Frame } from "@/components/frame"
import { Reveal } from "@/components/reveal"

export function Stats() {
  return (
    <Frame>
      <h2 className="px-5 py-14 text-3xl font-medium tracking-[-0.04em] sm:px-10 md:py-20 md:text-[2.6rem]">{site.stats.title}</h2>
      <dl className="grid grid-cols-2 gap-px border-t bg-border lg:grid-cols-5">
        {site.stats.items.map((s, i) => (
          <div key={s.label} className="bg-surface transition-colors duration-300 last:col-span-2 hover:bg-[var(--cell-hover)] lg:last:col-span-1">
            <Reveal delay={i * 70} className="flex flex-col px-5 py-9 sm:px-7 lg:px-6 lg:py-12">
              <dt className="order-2 mt-2 text-[13px] text-muted-foreground">{s.label}</dt>
              <dd className="text-3xl font-medium tracking-[-0.035em] tabular-nums md:text-4xl">{s.value}</dd>
            </Reveal>
          </div>
        ))}
      </dl>
    </Frame>
  )
}
