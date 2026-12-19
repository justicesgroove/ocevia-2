"use client"
import * as React from "react"
import { Dialog as P } from "radix-ui"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

const Sheet = P.Root
const SheetTrigger = P.Trigger
const SheetClose = P.Close
const SheetTitle = P.Title
function SheetContent({ className, children, ...props }: React.ComponentProps<typeof P.Content>) {
  return (
    <P.Portal>
      <P.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
      <P.Content data-lenis-prevent aria-describedby={undefined} className={cn("fixed inset-y-0 right-0 z-50 flex w-[min(20rem,85vw)] flex-col overflow-y-auto border-l bg-background p-5 duration-300 data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right", className)} {...props}>
        {children}
        <P.Close className="absolute right-3 top-3 grid size-10 place-items-center rounded-md text-muted-foreground hover:bg-accent" aria-label="Close menu"><X className="size-5" /></P.Close>
      </P.Content>
    </P.Portal>
  )
}
export { Sheet, SheetTrigger, SheetClose, SheetTitle, SheetContent }
