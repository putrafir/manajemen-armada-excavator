import type * as React from "react"

import { DashboardCard } from "@/components/dashboard-card"
import {
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface KpiCardProps {
  label: string
  value: React.ReactNode
  suffix?: React.ReactNode
  icon?: React.ReactNode
  footer?: React.ReactNode
  onClick?: () => void
  title?: string
  className?: string
  valueClassName?: string
}

export function KpiCard({
  label,
  value,
  suffix,
  icon,
  footer,
  onClick,
  title,
  className,
  valueClassName,
}: KpiCardProps) {
  return (
    <DashboardCard
      onClick={onClick}
      title={title}
      className={cn(
        onClick && "cursor-pointer transition-colors hover:bg-muted/30",
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-xs font-normal tracking-wide text-muted-foreground">
          {label}
        </CardTitle>
        {icon && (
          <span
            aria-hidden="true"
            className="text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0"
          >
            {icon}
          </span>
        )}
      </CardHeader>
      <CardContent className="flex flex-row items-baseline gap-1.5">
        <p
          className={cn(
            "text-2xl font-semibold tracking-tight tabular-nums",
            valueClassName
          )}
        >
          {value}
        </p>
        {suffix && (
          <span className="text-xs font-normal text-muted-foreground">
            {suffix}
          </span>
        )}
      </CardContent>
      {footer && (
        <CardFooter className="gap-1.5 rounded-none border-t-0 bg-background pt-0 text-xs text-muted-foreground">
          {footer}
        </CardFooter>
      )}
    </DashboardCard>
  )
}
