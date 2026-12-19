/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { site } from "@/config/site"
import { Frame, display } from "@/components/frame"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"

export function ClosingCta() {
  const c = site.cta
  return (
    <Frame className="pb-24 pt-24 md:pb-32 md:pt-32">
      <Reveal className="relative isolate overflow-hidden rounded-[2rem] border bg-surface px-6 py-16 text-center md:py-24">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_120%,var(--primary)_0%,transparent_72%)]" />
        <img src={site.logo} alt="" className="mx-auto size-14 rounded-full" />
        <h2 className={`${display} mx-auto mt-8 max-w-3xl text-4xl md:text-[3.6rem]`}>{c.title}</h2>
        <p className="mx-auto mt-6 max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground">{c.description}</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-14 px-8 text-base"><Link href={c.primary.href}>{c.primary.label}<ArrowRight aria-hidden /></Link></Button>
          <Button asChild size="lg" variant="secondary" className="h-14 px-8 text-base"><Link href={c.secondary.href}>{c.secondary.label}</Link></Button>
        </div>
      </Reveal>
    </Frame>
  )
}
