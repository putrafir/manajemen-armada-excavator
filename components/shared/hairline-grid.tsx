import type * as React from "react"

import { cn } from "@/lib/utils"

export function HairlineGrid({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("grid grid-cols-1 gap-px bg-border p-px", className)}
      {...props}
    />
  )
}
