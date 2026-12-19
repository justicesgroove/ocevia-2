import type { Metadata } from "next"
import { MessageCircle } from "lucide-react"
import { Frame } from "@/components/frame"
import { RevealText } from "@/components/reveal"
import { Button } from "@/components/ui/button"

// Not linked anywhere on the site and kept out of search results. Reach it at /roshacks.
export const metadata: Metadata = {
  title: "ROSHACKS",
  robots: { index: false, follow: false },
  icons: { icon: "/placeholders/logo-green.svg" },
}

const DISCORD = "https://discord.gg/HMhU4f25Pk"
const rise = "animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-700 motion-reduce:animate-none"

// Swaps the whole blue palette for green while this page is open (nav, footer, buttons, glows, menus).
// It lives only in this page, so every other page stays blue.
const GREEN_THEME = `
:root:root {
  --primary: #16401a; --brand: #65c562; --ring: #65c562;
  --glow: #3f9a3c; --glow-soft: #65c5621f; --dot-glow: #65c56266;
  --primary-hover: #1d5222; --cell-hover: #0f1a11; --btn: #65c562; --btn-fg: #0b0b0e;
}
header img, footer img { filter: hue-rotate(-112deg); }
`

export default function Roshacks() {
  return (
    <>
      <style>{GREEN_THEME}</style>
      <Frame className="!px-0" innerClassName="relative isolate flex min-h-[calc(100svh-5rem)] max-w-none flex-col items-center justify-center overflow-hidden px-5 py-24 text-center sm:px-10">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_50%_50%,#65c56226_0%,transparent_72%)]" />
        <div aria-hidden className="absolute left-1/2 top-1/2 -z-10">
          {[300, 520, 780, 1080].map((s, i) => (
            <span key={s} style={{ width: s, height: s, animationDelay: `${i * 0.8}s` }}
              className="ring-pulse absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/20" />
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-36 overflow-hidden">
          <svg viewBox="0 0 2880 160" preserveAspectRatio="none" className="h-full w-[200%] animate-marquee text-brand [--marquee-duration:38s] motion-reduce:animate-none">
            {[0, 1, 2].map(i => <path key={i} fill="none" stroke="currentColor" strokeDasharray="5 6" strokeOpacity={0.3 - i * 0.07} d={`M0 ${55 + i * 38}C240 ${5 + i * 38} 480 ${105 + i * 38} 720 ${55 + i * 38}S1200 ${5 + i * 38} 1440 ${55 + i * 38}S1920 ${105 + i * 38} 2160 ${55 + i * 38}S2640 ${5 + i * 38} 2880 ${55 + i * 38}`} />)}
          </svg>
        </div>

        <div className="hero-drift flex flex-col items-center">
          <h1 className="text-[clamp(2.75rem,13vw,8.5rem)] font-medium leading-none tracking-[-0.055em] text-brand"><RevealText>ROSHACKS</RevealText></h1>
          <div className={`${rise} delay-300 mt-10`}>
            <Button asChild size="lg" className="h-11 bg-brand px-5 text-[#0b0b0e] hover:bg-[#74d071]">
              <a href={DISCORD} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden />Join our Discord</a>
            </Button>
          </div>
        </div>
      </Frame>
    </>
  )
}
