import type * as React from "react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type SemanticTone =
  | "critical"
  | "warning"
  | "nominal"
  | "info"
  | "neutral"

const toneClasses: Record<SemanticTone, string> = {
  critical:
    "border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  warning:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  nominal:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  info: "border-border bg-muted text-foreground",
  neutral: "border-border bg-muted/60 text-muted-foreground",
}

const dotClasses: Record<SemanticTone, string> = {
  critical: "bg-rose-500",
  warning: "bg-amber-500",
  nominal: "bg-emerald-500",
  info: "bg-foreground",
  neutral: "bg-muted-foreground",
}

export function StatusBadge({
  tone = "neutral",
  dot = false,
  pulse = false,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Badge>, "variant"> & {
  tone?: SemanticTone
  dot?: boolean
  pulse?: boolean
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-md font-medium tabular-nums",
        toneClasses[tone],
        className
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex size-1.5 shrink-0">
          {pulse && (
            <span
              className={cn(
                "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                dotClasses[tone]
              )}
            />
          )}
          <span
            className={cn(
              "relative inline-flex size-1.5 rounded-full",
              dotClasses[tone]
            )}
          />
        </span>
      )}
      {children}
    </Badge>
  )
}
