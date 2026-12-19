import { cn } from "@/lib/utils"
import { RevealText } from "@/components/reveal"

/** A page section: centered column, no side rules. */
export function Frame({ className, innerClassName, children }: { className?: string; innerClassName?: string; children: React.ReactNode }) {
  return (
    <section className={cn("px-4 sm:px-6", className)}>
      <div className={cn("mx-auto max-w-[68rem]", innerClassName)}>{children}</div>
    </section>
  )
}

/** Small rounded label above headings. Pass `icon` for a glyph or `dot` for a glowing status dot. */
export function Badge({ children, icon, dot, className }: { children: React.ReactNode; icon?: React.ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3.5 py-1.5 text-[13px] font-medium text-foreground/75", className)}>
      {dot && <span aria-hidden className="size-2 rounded-full bg-brand shadow-[0_0_12px_2px_var(--dot-glow)]" />}
      {icon && <span aria-hidden className="[&_svg]:size-3.5">{icon}</span>}
      {children}
    </span>
  )
}

export const display = "font-extrabold leading-[0.98] tracking-[-0.055em] text-balance"

export function SectionHeading({ eyebrow, title, description, icon, left }: { eyebrow?: string; title: string; description?: string; icon?: React.ReactNode; left?: boolean }) {
  return (
    <div className={cn("pb-12 pt-20 md:pb-14 md:pt-28", left ? "text-left" : "text-center")}>
      {eyebrow && <Badge icon={icon}>{eyebrow}</Badge>}
      <h2 className={cn(display, "mt-6 text-[2.5rem] md:text-[3.6rem] leading-[1]")}><RevealText>{title}</RevealText></h2>
      {description && <p className={cn("mt-5 max-w-xl text-pretty text-[17px] leading-relaxed text-muted-foreground", !left && "mx-auto")}>{description}</p>}
    </div>
  )
}

/** A rounded dark card. Use inside <CellGrid> or on its own. */
export const cell = "rounded-3xl border bg-surface"
export function CellGrid({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("grid gap-4", className)}>{children}</div>
}

/** White rounded tile that holds an icon on cards. */
export function IconTile({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("grid size-14 place-items-center rounded-2xl bg-white text-black [&_svg]:size-6", className)}>{children}</span>
}
