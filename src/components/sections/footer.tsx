/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { site } from "@/config/site"

const KEY = ["status", "pricing", "team", "careers", "privacy", "terms"]

export function Footer() {
  const f = site.footer
  const all = f.columns.flatMap(c => c.links)
  const key = KEY.flatMap(k => all.filter(l => l.label.toLowerCase().startsWith(k)).slice(0, 1))
  const quick = key.length >= 5 ? key : all.slice(0, 7)
  return (
    <footer className="border-t px-4 sm:px-6">
      <div className="mx-auto max-w-[74rem]">
        <details className="group border-b border-white/[.06] py-4">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
            All pages <span aria-hidden className="transition-transform group-open:rotate-90">›</span>
          </summary>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 pb-6 pt-5 sm:grid-cols-3 md:grid-cols-5">
            {f.columns.map(col => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="text-xs font-semibold">{col.title}</h3>
                <ul className="mt-2">{col.links.map(l => <li key={l.label}><Link href={l.href} className="flex min-h-9 items-center text-[13px] text-muted-foreground transition-colors hover:text-foreground">{l.label}</Link></li>)}</ul>
              </nav>
            ))}
          </div>
        </details>
        <div className="flex flex-col items-center gap-5 py-9 text-sm text-muted-foreground lg:flex-row lg:justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 font-semibold text-foreground"><img src={site.logo} alt="" className="size-6 rounded-md" />{site.name}</Link>
            <span>{f.copyright}</span>
          </div>
          <p className="text-center text-foreground/85">{f.disclaimer}</p>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            {quick.map(l => <li key={l.label}><Link href={l.href} className="flex min-h-9 items-center transition-colors hover:text-foreground">{l.label}</Link></li>)}
            <li><Link href="/admin" className="flex min-h-9 items-center transition-colors hover:text-foreground">Admin</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
