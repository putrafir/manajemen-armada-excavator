"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  GlobeIcon,
  MapPinIcon,
  SearchIcon,
  ShieldAlertIcon,
} from "lucide-react";

import { AppBreadcrumbs } from "@/components/app-breadcrumbs";
import { CustomSidebarTrigger } from "@/components/custom-sidebar-trigger";
import { DecorIcon } from "@/components/decor-icon";
import { navLinks } from "@/components/nav-config";
import { NavUser } from "@/components/nav-user";
import { StatusBadge } from "@/components/shared/status-badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { PIT_SCOPES, useTelemetry } from "@/context/TelemetryContext";
import { cn } from "@/lib/utils";

interface UnitSearchResult {
  id: string;
  model: string;
  site: string;
  status: "CRITICAL" | "HIGH" | "NOMINAL";
  cmsi: number;
}

const SEARCH_FLEET_INDEX: UnitSearchResult[] = [
  { id: "EX-04", model: "XCMG XE4000 Mining Shovel", site: "Pit 4 North Bench", status: "CRITICAL", cmsi: 94.0 },
  { id: "EX-12", model: "XCMG XE7000 Mining Excavator", site: "Pit 2 West Bench", status: "HIGH", cmsi: 83.1 },
  { id: "EX-17", model: "XCMG XE4000 Mining Shovel", site: "Pit 2 Deep Sump", status: "CRITICAL", cmsi: 92.4 },
  { id: "EX-27", model: "XCMG XE2000 Mining Excavator", site: "Pit 1 North Cut", status: "HIGH", cmsi: 79.4 },
  { id: "EX-33", model: "XCMG XE7000 Mining Excavator", site: "Pit 3 East Highwall", status: "CRITICAL", cmsi: 91.0 },
  { id: "EX-08", model: "XCMG XE1250 Mining Excavator", site: "Pit 4 Waste Dump", status: "HIGH", cmsi: 76.2 },
  { id: "EX-15", model: "XCMG XE2000 Mining Excavator", site: "Pit 3 South Ramp", status: "HIGH", cmsi: 74.5 },
  { id: "EX-19", model: "XCMG XE950G Heavy Excavator", site: "Pit 3 Overburden", status: "NOMINAL", cmsi: 44.0 },
  { id: "EX-31", model: "XCMG XE700D Heavy Excavator", site: "Pit 1 South Cut", status: "NOMINAL", cmsi: 38.6 },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { pitScope, setPitScope } = useTelemetry();

  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close search dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSearchResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeItem = navLinks.find((item) => item.path === pathname);
  const currentScopeObj =
    PIT_SCOPES.find((s) => s.id === pitScope) || PIT_SCOPES[0];

  const filteredUnits =
    searchQuery.trim() === ""
      ? []
      : SEARCH_FLEET_INDEX.filter(
          (u) =>
            u.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.site.toLowerCase().includes(searchQuery.toLowerCase())
        );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredUnits.length > 0) {
      router.push(`/diagnostics?unit=${filteredUnits[0].id}`);
      setShowSearchResults(false);
      setSearchQuery("");
    }
  };

  const handleSelectUnit = (unitId: string) => {
    router.push(`/diagnostics?unit=${unitId}`);
    setShowSearchResults(false);
    setSearchQuery("");
  };

  const alarms = [
    {
      unit: "EX-04",
      severity: "CRITICAL" as const,
      msg: "142 Hz Cavitation resonance & differential pressure drop >35 bar",
      pit: "Pit 4 North Bench (-140m RL)",
      time: "4 mins ago",
    },
    {
      unit: "EX-17",
      severity: "CRITICAL" as const,
      msg: "155 Hz Main relief valve acoustic flutter during hard stall",
      pit: "Pit 2 Deep Sump",
      time: "18 mins ago",
    },
    {
      unit: "EX-12",
      severity: "HIGH" as const,
      msg: "88 Hz Slew bearing harmonic shock & boundary film breakdown",
      pit: "Pit 2 West Bench",
      time: "32 mins ago",
    },
    {
      unit: "EX-27",
      severity: "HIGH" as const,
      msg: "12.4 L/min Boom cylinder bypass flow detected on descent",
      pit: "Pit 1 North Cut",
      time: "1 hour ago",
    },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4 md:px-6",
        "bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/50"
      )}
    >
      <DecorIcon className="hidden md:block" position="bottom-left" />

      {/* Left: Sidebar trigger + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <CustomSidebarTrigger />
        <Separator
          className="h-4 data-[orientation=vertical]:self-center"
          orientation="vertical"
        />
        <AppBreadcrumbs page={activeItem} />
      </div>

      {/* Right: Operational controls + Alarms + Theme + User */}
      <div className="flex items-center gap-2">
        {/* Global Pit Scope Switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="hidden cursor-pointer gap-1.5 text-xs sm:inline-flex"
              title="Switch Operational View between Global Site or Specific Pit"
            >
              {pitScope === "ALL" ? (
                <GlobeIcon className="size-3.5 text-muted-foreground" />
              ) : (
                <MapPinIcon className="size-3.5 text-muted-foreground" />
              )}
              <span className="max-w-[130px] truncate xl:max-w-[170px]">
                {pitScope === "ALL" ? "All Pits" : currentScopeObj.code}
              </span>
              <ChevronDownIcon className="size-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-wider uppercase">
                Monitoring Domain
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {pitScope === "ALL" ? "Global" : "Pit Level"}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {PIT_SCOPES.map((scope) => {
                const isSelected = pitScope === scope.id;
                return (
                  <DropdownMenuItem
                    key={scope.id}
                    onSelect={() => setPitScope(scope.id)}
                    className="flex cursor-pointer items-start justify-between gap-2 py-2"
                  >
                    <div className="flex min-w-0 items-start gap-2">
                      {scope.id === "ALL" ? (
                        <GlobeIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium text-foreground">
                          {scope.name}
                        </div>
                        <div className="truncate text-[10px] text-muted-foreground">
                          {scope.elevation} &bull; {scope.supervisor}
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-foreground" />
                    )}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Quick-Search Machine Input */}
        <div ref={searchContainerRef} className="relative hidden w-44 xl:block xl:w-52">
          <form onSubmit={handleSearchSubmit}>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              id="header-unit-search"
              aria-label="Search excavator unit"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              placeholder="Search unit (EX-04)..."
              className="h-7 pl-8 text-xs"
            />
          </form>

          {showSearchResults && filteredUnits.length > 0 && (
            <div className="absolute top-full right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 animate-in fade-in zoom-in-95">
              <div className="border-b bg-muted/40 px-2.5 py-1.5 font-mono text-[10px] text-muted-foreground uppercase">
                Matching Units ({filteredUnits.length})
              </div>
              <div className="max-h-60 divide-y divide-border overflow-y-auto">
                {filteredUnits.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectUnit(u.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left transition-colors hover:bg-accent"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-medium text-foreground">
                          {u.id}
                        </span>
                        <span className="truncate text-[11px] text-muted-foreground">
                          {u.model}
                        </span>
                      </div>
                      <div className="truncate text-[10px] text-muted-foreground">
                        {u.site}
                      </div>
                    </div>
                    <StatusBadge
                      tone={
                        u.status === "CRITICAL"
                          ? "critical"
                          : u.status === "HIGH"
                            ? "warning"
                            : "nominal"
                      }
                      className="text-[10px]"
                    >
                      {u.cmsi}
                    </StatusBadge>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live Mining Alarms Bell */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              aria-label="Operational Anomaly Alarms"
              size="icon-sm"
              variant="outline"
              className="relative cursor-pointer"
              title="Operational Anomaly Alarms"
            >
              <BellIcon />
              <span className="absolute top-1 right-1 size-1.5 rounded-full bg-rose-500" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-88 p-0">
            <div className="flex items-center justify-between border-b px-3 py-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                <ShieldAlertIcon className="size-3.5 text-rose-500" />
                <span>Live Mining Alarms</span>
              </div>
              <StatusBadge tone="critical" className="text-[10px]">
                {alarms.length} Active
              </StatusBadge>
            </div>
            <div className="max-h-80 divide-y divide-border overflow-y-auto">
              {alarms.map((al) => (
                <div
                  key={al.unit}
                  className="space-y-1.5 px-3 py-2.5 text-xs transition-colors hover:bg-muted/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          al.severity === "CRITICAL"
                            ? "bg-rose-500"
                            : "bg-amber-500"
                        )}
                      />
                      <span className="font-mono font-medium text-foreground">
                        {al.unit}
                      </span>
                      <StatusBadge
                        tone={al.severity === "CRITICAL" ? "critical" : "warning"}
                        className="h-4 px-1.5 text-[10px]"
                      >
                        {al.severity}
                      </StatusBadge>
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {al.time}
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug text-muted-foreground">
                    {al.msg}
                  </p>
                  <div className="flex items-center justify-between pt-0.5 text-[10px]">
                    <span className="text-muted-foreground">{al.pit}</span>
                    <DropdownMenuItem asChild className="h-auto p-0">
                      <Link
                        href={`/diagnostics?unit=${al.unit}`}
                        className="font-medium text-foreground underline-offset-4 hover:underline"
                      >
                        Investigate &rarr;
                      </Link>
                    </DropdownMenuItem>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t bg-muted/30 p-2 text-center">
              <DropdownMenuItem asChild className="justify-center">
                <Link
                  href="/analytics"
                  className="w-full justify-center text-xs font-medium text-foreground"
                >
                  View All CMMS Work Orders &rarr;
                </Link>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme Toggle */}
        <ThemeToggle />

        <Separator
          className="h-4 data-[orientation=vertical]:self-center"
          orientation="vertical"
        />

        {/* Operator Profile Menu */}
        <NavUser />
      </div>
    </header>
  );
}
