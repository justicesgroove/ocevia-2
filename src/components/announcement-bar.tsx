/* eslint-disable @next/next/no-img-element */
import { unstable_cache } from "next/cache"
import { Megaphone } from "lucide-react"
import { listAnnouncements } from "@/lib/store"
import { freshActors } from "@/lib/live-profiles"

// Refreshes within a minute on its own, and instantly when an admin posts or removes one.
const load = unstable_cache(async () => { try { return await freshActors(await listAnnouncements()) } catch { return [] } }, ["announcements"], { tags: ["announcements"], revalidate: 60 })

/** Shown above the nav on every page until an admin removes it. */
export async function AnnouncementBar() {
  const list = await load()
  if (!list.length) return null
  return (
    <div role="region" aria-label="Announcements" className="relative z-50 border-b border-brand/20 bg-primary/55">
      {list.map(a => (
        <div key={a.id} className="border-b border-brand/10 px-4 py-2.5 last:border-b-0 sm:px-6">
          <p className="mx-auto flex max-w-[74rem] flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center text-[13px] leading-snug">
            {a.author.avatar
              ? <img src={a.author.avatar} alt="" className="size-6 rounded-full object-cover" />
              : <Megaphone aria-hidden className="size-4 text-brand" />}
            <span className="font-medium text-foreground">{a.author.name}</span>
            <span aria-hidden className="text-muted-foreground/50">·</span>
            <span className="text-balance text-foreground/80">{a.message}</span>
          </p>
        </div>
      ))}
    </div>
  )
}
