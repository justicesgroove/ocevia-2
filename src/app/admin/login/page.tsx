/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { redirect } from "next/navigation"
import { AlertCircle, LockKeyhole } from "lucide-react"
import { site } from "@/config/site"
import { loginCopy } from "@/config/team"
import { Button } from "@/components/ui/button"
import { DiscordIcon } from "@/components/brand-icons"
import { getSession } from "@/lib/auth"

const errors: Record<string, string> = {
  config: "Admin sign-in isn't set up yet. Add the Discord keys in Vercel (see the setup guide).",
  state: "That sign-in link expired. Please try again.",
  cancelled: "Sign-in was cancelled.",
  discord: "Discord didn't answer. Please try again in a moment.",
  denied: "That Discord account doesn't have Administrator access in the Ocevia server.",
}
const rise = "animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-700 motion-reduce:animate-none"

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getSession()) redirect("/admin")
  const err = errors[(await searchParams).error ?? ""]
  return (
    <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] items-center justify-center overflow-hidden px-4 py-14 sm:px-6">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_55%_at_50%_30%,var(--primary)_0%,transparent_75%)] opacity-70" />
      <div className={`${rise} w-full max-w-[26rem] overflow-hidden rounded-2xl border bg-surface/90 shadow-[0_30px_80px_-30px_var(--glow)] backdrop-blur`}>
        {/* dashed orbit art with the logo at the top */}
        <div aria-hidden className="relative h-44 overflow-hidden border-b border-dashed">
          <div className="absolute left-1/2 top-[3.6rem] -translate-x-1/2">
            {[88, 156, 232, 320, 420].map((s, i) => (
              <span key={s} style={{ width: s, height: s, animationDelay: `${i * 0.6}s` }}
                className="ring-pulse absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-brand/25" />
            ))}
          </div>
          <div className="absolute left-1/2 top-[3.6rem] flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-brand/30 bg-primary shadow-[0_0_40px_-6px_var(--glow)]">
            <img src={site.logo} alt="" className="size-8" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent" />
        </div>

        <div className="px-7 pb-8 pt-6 text-center sm:px-9">
          <span className="mx-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs text-muted-foreground"><LockKeyhole aria-hidden className="size-3" />Staff only</span>
          <h1 className="mt-4 text-balance text-[1.7rem] font-medium leading-tight tracking-[-0.04em]">Welcome to the <span className="text-brand">admin desk</span></h1>
          <p className="mx-auto mt-2.5 max-w-xs text-pretty text-sm leading-relaxed text-muted-foreground">{loginCopy.subtitle}</p>

          {err && (
            <p role="alert" className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#f2879b]/30 bg-[#f2879b]/10 px-3.5 py-3 text-left text-[13px] leading-snug text-[#f6a9b8]">
              <AlertCircle aria-hidden className="mt-px size-4 shrink-0" />{err}
            </p>
          )}

          <Button asChild size="lg" className="mt-6 h-11 w-full">
            {/* plain link on purpose: this route redirects off-site */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/api/auth/discord/login"><DiscordIcon className="size-[18px]" />{loginCopy.button}</a>
          </Button>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{loginCopy.note}</p>

          <p className="mt-6 text-xs text-muted-foreground">
            By continuing you agree to our <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">Terms</Link> and <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </section>
  )
}
