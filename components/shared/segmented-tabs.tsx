"use client"

import type * as React from "react"

import { cn } from "@/lib/utils"

export interface SegmentedTabItem<T extends string> {
  value: T
  label: React.ReactNode
  count?: number
  dotClassName?: string
  icon?: React.ReactNode
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: SegmentedTabItem<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex flex-wrap items-center gap-0.5 rounded-lg border bg-muted/60 p-0.5 text-xs",
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              isActive
                ? "bg-background text-foreground shadow-2xs ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item.dotClassName && (
              <span
                className={cn("size-1.5 shrink-0 rounded-full", item.dotClassName)}
              />
            )}
            {item.icon && (
              <span className="[&_svg]:size-3.5 [&_svg]:shrink-0">
                {item.icon}
              </span>
            )}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "rounded-sm px-1.5 py-0.25 font-mono text-[10px] tabular-nums",
                  isActive
                    ? "bg-muted text-foreground"
                    : "bg-background/60 text-muted-foreground"
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
