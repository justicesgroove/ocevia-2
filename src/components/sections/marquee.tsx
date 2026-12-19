/* eslint-disable @next/next/no-img-element */
import { site } from "@/config/site"
import { Frame } from "@/components/frame"

export function Marquee() {
  const m = site.marquee
  return (
    <Frame className="bg-surface" innerClassName="grid md:grid-cols-[17rem_minmax(0,1fr)]">
      <p className="flex items-center border-b border-dashed px-5 py-6 text-[15px] leading-relaxed text-muted-foreground sm:px-10 md:border-b-0 md:border-r">{m.label}</p>
      <div className="group min-w-0 overflow-hidden py-6 md:py-9 motion-reduce:overflow-x-auto">
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none" style={{ "--marquee-duration": `${m.secondsPerLoop}s` } as React.CSSProperties}>
          {[0, 1].map(copy => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 gap-3 pr-3">
              {m.items.map((item, i) => (
                <li key={i} className="flex min-w-48 items-center gap-3 rounded-full border py-2 pl-2 pr-6 transition-colors hover:border-brand/40">
                  <img src={item.image} alt="" className="size-10 rounded-full object-cover" />
                  <span className="whitespace-nowrap leading-tight"><span className="block text-sm font-medium">{item.name}</span><span className="mt-0.5 block text-xs text-muted-foreground">{item.members}</span></span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </Frame>
  )
}
