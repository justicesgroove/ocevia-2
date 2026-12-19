import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-[var(--btn,#fff)] text-[var(--btn-fg,#0a0a0a)] shadow-[0_10px_34px_-10px_rgba(255,255,255,.4)] hover:bg-[var(--btn,#fff)]/88 hover:shadow-[0_10px_40px_-8px_rgba(255,255,255,.55)]",
        secondary: "border border-brand/20 bg-primary/45 text-foreground hover:border-brand/35 hover:bg-primary/75",
        outline: "border border-white/12 bg-transparent hover:bg-white/[.06] hover:text-foreground",
        ghost: "hover:bg-white/[.07] hover:text-foreground",
      },
      size: { default: "h-10 px-5", lg: "h-11 px-6", icon: "size-10" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({ className, variant, size, asChild = false, ...props }:
  React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
