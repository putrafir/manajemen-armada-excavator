import type * as React from "react"

import { DashboardCard } from "@/components/dashboard-card"
import { CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface PageHeaderCardProps {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

export function PageHeaderCard({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderCardProps) {
  return (
    <DashboardCard className={cn("col-span-full py-5", className)}>
      <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 space-y-1">
          {eyebrow && (
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
              {eyebrow}
            </div>
          )}
          <h1 className="font-heading text-lg font-medium tracking-tight text-foreground md:text-xl">
            {title}
          </h1>
          {description && (
            <div className="text-xs text-muted-foreground">{description}</div>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        )}
      </CardContent>
    </DashboardCard>
  )
}
