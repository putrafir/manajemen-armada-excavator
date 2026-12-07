"use client"

import type * as React from "react"
import Link from "next/link"
import { CheckCircle2Icon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function AppToast({
  title,
  message,
  actionHref,
  actionLabel,
  onClose,
}: {
  title?: string
  message: string
  actionHref?: string
  actionLabel?: string
  onClose: () => void
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-6 bottom-6 z-50 flex max-w-md items-center gap-3 rounded-lg border bg-popover px-4 py-3 text-xs text-popover-foreground shadow-lg ring-1 ring-foreground/10 animate-in fade-in slide-in-from-bottom-2"
    >
      <CheckCircle2Icon className="size-4 shrink-0 text-emerald-500" />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <div className="font-medium text-foreground">{title}</div>}
        <div className="text-muted-foreground">{message}</div>
      </div>
      {actionHref && actionLabel && (
        <Button asChild size="xs" variant="default">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        <XIcon />
      </Button>
    </div>
  )
}
