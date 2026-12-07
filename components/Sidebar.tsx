"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BrandLogo } from "@/components/brand-logo";
import { navGroups } from "@/components/nav-config";
import { NavGroup } from "@/components/nav-group";
import {
  Sidebar as UiSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { PIT_SCOPES, useTelemetry } from "@/context/TelemetryContext";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const pathname = usePathname();
  const { pitScope, isStreaming, telemetry } = useTelemetry();

  const currentScopeObj =
    PIT_SCOPES.find((s) => s.id === pitScope) || PIT_SCOPES[0];
  const latency = telemetry?.latency_ms ?? 42;

  return (
    <UiSidebar
      className={cn(
        "*:data-[slot=sidebar-inner]:bg-background",
        "*:data-[slot=sidebar-inner]:dark:bg-[radial-gradient(60%_18%_at_10%_0%,--theme(--color-foreground/.08),transparent)]",
        "**:data-[slot=sidebar-menu-button]:[&>span]:text-foreground/75"
      )}
      collapsible="icon"
      variant="sidebar"
    >
      <SidebarHeader className="h-14 justify-center border-b px-2">
        <SidebarMenuButton asChild tooltip="TerraCortex">
          <Link href="/">
            <BrandLogo className="h-4.5 w-auto group-data-[collapsible=icon]:size-4" />
            <span className="font-medium text-foreground!">TerraCortex</span>
          </Link>
        </SidebarMenuButton>
      </SidebarHeader>

      <SidebarContent>
        {navGroups.map((group, index) => (
          <NavGroup
            key={`sidebar-group-${index}`}
            {...group}
            pathname={pathname}
          />
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-0 p-0">
        <div
          className={cn(
            "relative flex flex-col gap-1 overflow-hidden border-t px-4 pt-3 pb-2.5 *:text-nowrap",
            "transition-opacity group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:opacity-0"
          )}
        >
          <span className="font-mono text-[10px] font-light text-muted-foreground">
            DOMAIN SCOPE
          </span>
          <p className="truncate font-heading text-xs font-medium text-foreground">
            {pitScope === "ALL" ? "Site-Wide Fleet" : currentScopeObj.code}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground tabular-nums">
            <span
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                isStreaming ? "bg-emerald-500" : "bg-muted-foreground"
              )}
            />
            <span>
              {isStreaming ? `Telemetry Live · ${latency}ms` : "Stream Paused"}
            </span>
          </div>
        </div>

        <div className="border-t px-4 pt-3 pb-2.5 transition-opacity group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:opacity-0">
          <p className="text-nowrap text-[9px] text-muted-foreground">
            © {new Date().getFullYear()} TerraCortex Operations
          </p>
        </div>
      </SidebarFooter>
    </UiSidebar>
  );
}
