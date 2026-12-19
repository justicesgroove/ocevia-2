"use client"
import Link from "next/link"
import { useState } from "react"
import { Search } from "lucide-react"
import type { PageData } from "@/config/site"
import { icon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { CardGrid } from "@/components/cards"
import { cn } from "@/lib/utils"

const input = "w-full rounded-lg border bg-background px-3.5 text-base outline-none transition focus:border-brand/60 focus:ring-2 focus:ring-brand/20"

export function SearchGrid({ cards, iconName }: { cards: Extract<PageData, { kind: "cards" }>["cards"]; iconName: string }) {
  const [q, setQ] = useState("")
  const list = cards.filter(c => [c.title, c.description, c.meta].join(" ").toLowerCase().includes(q.trim().toLowerCase()))
  return (<>
    <div className="px-5 py-5 sm:px-10"><label className="relative block max-w-sm"><Search aria-hidden className="absolute left-3.5 top-3.5 size-4 text-muted-foreground" />
      <input type="search" aria-label="Search" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} className={cn(input, "h-11 pl-10")} />
    </label></div>
    <CardGrid cards={list} iconName={iconName} />
    {!list.length && <p className="border-t py-16 text-center text-sm text-muted-foreground">No results.</p>}
  </>)
}

export function FormPanel({ form, notice, iconName }: { form: Extract<PageData, { kind: "form" }>; notice: string; iconName: string }) {
  const [sent, setSent] = useState(false)
  const I = icon(iconName)
  return (<>
    <div className="relative hidden place-items-center overflow-hidden border-r border-dashed bg-surface lg:grid">
      <I aria-hidden className="size-24 text-brand/25" strokeWidth={1.1} />
      <svg aria-hidden viewBox="0 0 600 180" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-44 w-full text-brand">
        {[0, 1, 2].map(i => <path key={i} fill="none" stroke="currentColor" strokeDasharray="5 6" strokeOpacity={0.28 - i * 0.07} d={`M0 ${65 + i * 42}C100 ${15 + i * 42} 200 ${115 + i * 42} 300 ${65 + i * 42}S500 ${15 + i * 42} 600 ${65 + i * 42}`} />)}
      </svg>
    </div>
    <div className="px-5 py-14 sm:px-10 md:py-20">
      <div className="mx-auto max-w-md">
        {/* TODO: connect to your backend or auth provider. */}
        <form className="grid gap-5" onSubmit={e => { e.preventDefault(); setSent(true) }}>
          {form.fields.map(f => (
            <label key={f.label} className="grid gap-2 text-sm font-medium">{f.label}
              {f.type === "textarea" ? <textarea required rows={6} className={cn(input, "py-3")} /> : <input required type={f.type} className={cn(input, "h-11")} />}
            </label>
          ))}
          <Button size="lg" className="mt-2 h-11">{form.submit}</Button>
          {sent && <p role="status" className="text-center text-sm text-brand">{notice}</p>}
        </form>
        <div className="mt-4 flex flex-col items-center">
          {form.links?.map(l => <Link key={l.href} href={l.href} className="flex min-h-10 items-center text-sm text-muted-foreground hover:text-brand">{l.label}</Link>)}
        </div>
      </div>
    </div>
  </>)
}
