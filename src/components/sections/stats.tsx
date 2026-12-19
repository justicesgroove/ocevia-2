import { site } from "@/config/site"
import { Frame, display } from "@/components/frame"
import { Reveal } from "@/components/reveal"

export function Stats() {
  return (
    <Frame>
      <h2 className={`${display} pb-12 pt-24 text-center text-[2.5rem] md:pb-14 md:pt-32 md:text-[3.6rem]`}>{site.stats.title}</h2>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {site.stats.items.map((s, i) => (
          <Reveal key={s.label} delay={i * 70} className="rounded-3xl border bg-surface p-6 last:col-span-2 lg:last:col-span-1">
            <dd className="text-4xl font-extrabold tracking-[-0.05em] tabular-nums">{s.value}</dd>
            <dt className="mt-2 text-sm text-muted-foreground">{s.label}</dt>
          </Reveal>
        ))}
      </dl>
    </Frame>
  )
}
