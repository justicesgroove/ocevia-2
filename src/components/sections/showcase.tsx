import Image from "next/image"
import { site } from "@/config/site"
import { icon } from "@/components/icons"
import { Frame, SectionHeading } from "@/components/frame"
import { Reveal } from "@/components/reveal"

export function Showcase() {
  const s = site.showcase
  return (
    <Frame>
      <SectionHeading eyebrow={s.eyebrow} title={s.title} description={s.description} />
      <div className="px-3 pb-12 sm:px-10 md:pb-20">
        <div className="rise-in rounded-2xl border p-1.5 shadow-[0_0_120px_-40px_var(--glow)] md:p-2">
          <Image {...s.image} alt={s.image.alt} unoptimized={s.image.src.endsWith(".svg")} className="mx-auto h-auto max-h-[42rem] w-full rounded-xl bg-[#0e0f16] object-contain" />
        </div>
      </div>
      <div className="grid gap-px border-t bg-border md:grid-cols-3">
        {s.callouts.map((c, i) => { const I = icon(c.icon); return (
          <div key={c.title} className="bg-surface">
            <Reveal delay={i * 90} className="px-5 py-9 sm:px-10 md:px-7 lg:px-10 lg:py-11">
              <span className="grid size-10 place-items-center rounded-lg border text-brand"><I aria-hidden className="size-[18px]" /></span>
              <h3 className="mt-6 font-medium tracking-tight">{c.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{c.description}</p>
            </Reveal>
          </div>) })}
      </div>
    </Frame>
  )
}
