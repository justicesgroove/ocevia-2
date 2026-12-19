"use client"
import { useEffect, useRef } from "react"
import { observe } from "@/lib/observe"
import { cn } from "@/lib/utils"

/** Rises into place when scrolled into view. Plain CSS handles the motion. */
export function Reveal({ className, children, delay = 0 }: { className?: string; children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => (ref.current ? observe(ref.current) : undefined), [])
  return <div ref={ref} className={cn("rv", className)} style={{ "--d": `${delay}ms` } as React.CSSProperties}>{children}</div>
}

/** Headline whose words slide up out of a mask, one after another. */
export function RevealText({ children, delay = 0 }: { children: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => (ref.current ? observe(ref.current) : undefined), [])
  return (
    <span ref={ref} className="rv-text" aria-label={children}>
      {children.split(" ").map((w, i) => (
        <span key={i} aria-hidden>
          <span className="rv-mask"><span className="rv-word" style={{ "--d": `${delay + i * 55}ms` } as React.CSSProperties}>{w}</span></span>{" "}
        </span>
      ))}
    </span>
  )
}
