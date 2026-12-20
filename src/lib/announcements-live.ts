import { unstable_cache } from "next/cache"
import { freshActors } from "./live-profiles"
import { listAnnouncements } from "./store"

// Refreshes within a minute on its own, and instantly when an admin posts or removes one.
export const loadAnnouncements = unstable_cache(async () => { try { return await freshActors(await listAnnouncements()) } catch { return [] } }, ["announcements"], { tags: ["announcements"], revalidate: 60 })
