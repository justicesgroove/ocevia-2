import { unstable_cache } from "next/cache"
import { docAll } from "./store"

/** How many workspaces exist. Re-counted within a minute, and straight away whenever one is created or deleted. */
export const workspaceCount = unstable_cache(async (): Promise<number | null> => {
  try { return (await docAll("workspaces")).length } catch { return null }
}, ["workspace-count"], { tags: ["workspace-count"], revalidate: 60 })
