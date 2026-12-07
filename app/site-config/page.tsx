"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  FileCheck,
  Plus,
  Sliders,
  Upload,
} from "lucide-react";

import { DashboardCard } from "@/components/dashboard-card";
import { AppToast } from "@/components/shared/app-toast";
import { HairlineGrid } from "@/components/shared/hairline-grid";
import { KpiCard } from "@/components/shared/kpi-card";
import { PageHeaderCard } from "@/components/shared/page-header-card";
import { SegmentedTabs } from "@/components/shared/segmented-tabs";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function SiteConfigPage() {
  const [activeSiteFilter, setActiveSiteFilter] = useState<string>("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New sector form state
  const [newSecCode, setNewSecCode] = useState("SEC-PIL-05");
  const [newSecName, setNewSecName] = useState(
    "Pilbara Sector 5 - South Deep Cut"
  );
  const [newSecDatum, setNewSecDatum] = useState("-160.00m RL");
  const [newSecStratum, setNewSecStratum] = useState("Dense Basalt / Hematite");
  const [newSecMpa, setNewSecMpa] = useState("192 MPa");
  const [newSecUnits, setNewSecUnits] = useState("EX-04, EX-12");

  const [sectorsList, setSectorsList] = useState([
    {
      id: "sec-1",
      siteGroup: "PILBARA",
      pitId: "pit-4",
      code: "SEC-PIL-04A • BENCH 12B",
      name: "Pilbara Sector 4 - North Pit",
      status: "ACTIVE",
      datum: "-140.40m RL",
      step: "Step interval: 12.0m",
      stratum: "Dense Basalt Sp",
      stratumRisk: "184 MPa (High Wear)",
      units: ["EX-04", "EX-08", "EX-12", "EX-27", "EX-31"],
      capacity: "14 Excavators • 92% Capacity",
      node: "Node-04 Starlink Mesh",
      latency: "42ms • 99.8% QOS",
    },
    {
      id: "sec-2",
      siteGroup: "PILBARA",
      pitId: "pit-4",
      code: "SEC-PIL-04B • BENCH 09A",
      name: "Pilbara Sector 4B - North Bench",
      status: "ACTIVE",
      datum: "-120.00m RL",
      step: "Step interval: 10.0m",
      stratum: "Banded Iron (BI)",
      stratumRisk: "208 MPa (Ultra-Hard)",
      units: ["EX-08", "EX-15", "EX-19", "EX-22"],
      capacity: "11 Excavators • 84% Capacity",
      node: "Node-04B Dual LTE / 5G",
      latency: "18ms • 99.9% QOS",
    },
    {
      id: "sec-3",
      siteGroup: "PILBARA",
      pitId: "pit-2",
      code: "SEC-PIL-02 • WALL BENCH 04",
      name: "Pilbara Sector 2 - West Wall",
      status: "ACTIVE",
      datum: "-80.50m RL",
      step: "Step interval: 15.0m",
      stratum: "Chert & Siderite",
      stratumRisk: "164 MPa (Moderate)",
      units: ["EX-02", "EX-10", "EX-14"],
      capacity: "9 Excavators • 75% Capacity",
      node: "Node-02 Mesh Substation",
      latency: "32ms • 99.4% QOS",
    },
    {
      id: "sec-4",
      siteGroup: "NEWMAN",
      pitId: "pit-2",
      code: "SEC-NWM-01 • DEEP SUMP",
      name: "Newman Sector 1 - Pit 2 Sump",
      status: "ACTIVE",
      datum: "-210.00m RL",
      step: "Step interval: 10.0m",
      stratum: "Hematite High Grade",
      stratumRisk: "172 MPa (Extreme)",
      units: ["EX-17", "EX-23", "EX-29"],
      capacity: "8 Excavators • 88% Capacity",
      node: "Node-01 Sump Gateway",
      latency: "28ms • 99.7% QOS",
    },
    {
      id: "sec-5",
      siteGroup: "NEWMAN",
      pitId: "pit-1",
      code: "SEC-NWM-03 • NORTH RIDGE",
      name: "Newman Sector 3 - Overburden Ridge",
      status: "ACTIVE",
      datum: "+80.20m RL",
      step: "Step interval: 18.0m",
      stratum: "Weathered Siltstone",
      stratumRisk: "82 MPa (Low)",
      units: ["EX-01", "EX-09", "EX-27"],
      capacity: "6 Excavators • 60% Capacity",
      node: "Node-03 Ridge Starlink",
      latency: "45ms • 99.2% QOS",
    },
    {
      id: "sec-6",
      siteGroup: "NEWMAN",
      pitId: "pit-1",
      code: "SEC-NWM-05 • EAST CUT",
      name: "Newman Sector 5 - East Flank",
      status: "INACTIVE",
      datum: "+15.00m RL",
      step: "Step interval: 12.0m",
      stratum: "Argillite Bed",
      stratumRisk: "115 MPa (Moderate)",
      units: ["EX-05", "EX-16"],
      capacity: "4 Excavators • 50% Capacity",
      node: "Node-05 Flank Mesh",
      latency: "36ms • 99.5% QOS",
    },
    {
      id: "sec-7",
      siteGroup: "GOLDFIELDS",
      pitId: "pit-3",
      code: "SEC-GLD-02 • HIGHWALL",
      name: "Goldfields Sector 2 - Pit 3 Highwall",
      status: "ACTIVE",
      datum: "-95.00m RL",
      step: "Step interval: 14.0m",
      stratum: "Quartz Vein & Granite",
      stratumRisk: "195 MPa (Extreme)",
      units: ["EX-15", "EX-33"],
      capacity: "7 Excavators • 70% Capacity",
      node: "Node-07 Highwall Mesh",
      latency: "34ms • 99.6% QOS",
    },
    {
      id: "sec-8",
      siteGroup: "GOLDFIELDS",
      pitId: "pit-3",
      code: "SEC-GLD-04 • DRAINAGE SUMP",
      name: "Goldfields Sector 4 - Drainage Basin",
      status: "ACTIVE",
      datum: "-210.40m RL",
      step: "Step interval: 8.0m",
      stratum: "Andesite Floor",
      stratumRisk: "135 MPa (Moderate)",
      units: ["EX-19", "EX-25"],
      capacity: "5 Excavators • 80% Capacity",
      node: "Node-08 Sump Node",
      latency: "40ms • 99.1% QOS",
    },
  ]);

  const filteredSectors = sectorsList.filter((s) => {
    if (activeSiteFilter === "ALL") return true;
    return s.siteGroup === activeSiteFilter;
  });

  const handleAddSectorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSec = {
      id: `sec-${Date.now()}`,
      siteGroup: activeSiteFilter === "ALL" ? "PILBARA" : activeSiteFilter,
      pitId: "pit-4",
      code: newSecCode,
      name: newSecName,
      status: "ACTIVE",
      datum: newSecDatum,
      step: "Step interval: 12.0m",
      stratum: newSecStratum,
      stratumRisk: `${newSecMpa} (Custom Spec)`,
      units: newSecUnits.split(",").map((u) => u.trim()),
      capacity: `${newSecUnits.split(",").length * 2} Excavators • Allocated`,
      node: "Starlink Telemetry Node",
      latency: "35ms • 99.9% QOS",
    };

    setSectorsList([newSec, ...sectorsList]);
    setShowAddModal(false);
    setToastMessage(`Mining Sector ${newSec.code} provisioned successfully!`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleImportGeoTiff = (e: React.FormEvent) => {
    e.preventDefault();
    setShowImportModal(false);
    setToastMessage(
      "GeoTIFF elevation model & pit bench geometries imported successfully!"
    );
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="pb-8">
      <HairlineGrid className="md:grid-cols-2 xl:grid-cols-4">
        {/* 1. Header Banner */}
        <PageHeaderCard
          eyebrow="FLEET CONFIGURATION • SITE GEOTECHNICAL REPOSITORY"
          title="Site & Sector Geotechnical Configuration"
          description="Manage open-cut pit geometries, bench datum elevations, and excavator fleet allocations across active mining sectors."
          actions={
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowImportModal(true)}
                className="cursor-pointer"
              >
                <Upload className="size-3.5" />
                Import GeoTIFF / Mine Plan
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => setShowAddModal(true)}
                className="cursor-pointer"
              >
                <Plus className="size-3.5" />
                Add New Sector
              </Button>
            </>
          }
        />

        {/* 2. Top Banner Telemetry Metrics */}
        <DashboardCard className="col-span-full py-3">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <StatusBadge tone="nominal" dot pulse className="font-mono text-[11px]">
              LEO MESH ACTIVE (Pilbara Hub 04)
            </StatusBadge>
            <div className="text-muted-foreground">
              BENCH RESOLUTION:{" "}
              <strong className="font-mono font-medium text-foreground">
                0.05m DEM
              </strong>
            </div>
            <div className="text-muted-foreground">
              DATUM:{" "}
              <strong className="font-mono font-medium text-foreground">
                AHD Newman Ref #09
              </strong>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <span>
                GNSS RTK Constellation Lock:{" "}
                <strong className="font-mono font-medium text-foreground">
                  28 SVs
                </strong>
              </span>
            </div>
          </CardContent>
        </DashboardCard>

        {/* 3. Four KPI Metric Cards */}
        <KpiCard
          label="Active Mining Sites"
          value={3}
          suffix="Operations"
          footer={
            <span>
              Pilbara &bull; Newman &bull; Goldfields{" "}
              <strong className="font-medium text-emerald-600 dark:text-emerald-400">
                (100% Up)
              </strong>
            </span>
          }
        />

        <KpiCard
          label="Configured Sectors"
          value={sectorsList.length}
          suffix="Pit Sectors"
          footer="Active Extraction · Continuous Telemetry"
        />

        <KpiCard
          label="Excavator Allocation"
          value="48 / 52"
          suffix="Units"
          footer={
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-foreground"
                style={{ width: "92%" }}
              />
            </div>
          }
        />

        <KpiCard
          label="Geotechnical Monitoring"
          value="100%"
          valueClassName="text-emerald-600 dark:text-emerald-400"
          suffix="Synced"
          footer={
            <span>
              In-situ Telemetry &bull; Latency:{" "}
              <strong className="font-mono font-medium text-foreground">
                32ms
              </strong>
            </span>
          }
        />

        {/* 4. Active Sector Filter Toolbar */}
        <DashboardCard className="col-span-full py-3">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <SegmentedTabs
              value={activeSiteFilter}
              onChange={setActiveSiteFilter}
              items={[
                {
                  value: "ALL",
                  label: "All Sectors",
                  count: sectorsList.length,
                },
                {
                  value: "PILBARA",
                  label: "Pilbara Iron",
                  count: sectorsList.filter((s) => s.siteGroup === "PILBARA")
                    .length,
                },
                {
                  value: "NEWMAN",
                  label: "Newman Ridge",
                  count: sectorsList.filter((s) => s.siteGroup === "NEWMAN")
                    .length,
                },
                {
                  value: "GOLDFIELDS",
                  label: "Goldfields Basin",
                  count: sectorsList.filter((s) => s.siteGroup === "GOLDFIELDS")
                    .length,
                },
              ]}
            />
            <div className="font-mono text-[11px] text-muted-foreground">
              Showing {filteredSectors.length} active sectors
            </div>
          </CardContent>
        </DashboardCard>

        {/* 5. Sector Cards Grid */}
        <div className="col-span-full grid grid-cols-1 gap-px bg-border md:grid-cols-2 xl:grid-cols-3">
          {filteredSectors.map((sec) => (
            <DashboardCard
              key={sec.id}
              className="flex flex-col justify-between gap-4 p-5 text-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-muted-foreground uppercase">
                    {sec.code}
                  </span>
                  <StatusBadge
                    tone={sec.status === "ACTIVE" ? "nominal" : "neutral"}
                    className="font-mono text-[10px]"
                  >
                    {sec.status}
                  </StatusBadge>
                </div>

                <h3 className="font-heading text-base font-medium text-foreground">
                  {sec.name}
                </h3>

                {/* Bench & Stratum Sub-grid */}
                <div className="grid grid-cols-2 gap-px bg-border p-px">
                  <div className="bg-muted/30 p-3">
                    <div className="font-mono text-[10px] text-muted-foreground uppercase">
                      Bench Elevation
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                      {sec.datum}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {sec.step}
                    </div>
                  </div>
                  <div className="bg-muted/30 p-3">
                    <div className="font-mono text-[10px] text-muted-foreground uppercase">
                      Rock Stratum
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-foreground">
                      {sec.stratum}
                    </div>
                    <div
                      className={cn(
                        "text-[10px] font-medium",
                        sec.stratumRisk.includes("Extreme") ||
                          sec.stratumRisk.includes("High") ||
                          sec.stratumRisk.includes("Ultra-Hard")
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-amber-600 dark:text-amber-400"
                      )}
                    >
                      {sec.stratumRisk}
                    </div>
                  </div>
                </div>

                {/* Assigned Fleet */}
                <div>
                  <div className="mb-1.5 flex justify-between text-[11px] text-muted-foreground">
                    <span className="font-mono uppercase">Assigned Fleet</span>
                    <span className="font-medium text-foreground">
                      {sec.capacity}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sec.units.map((u, i) => (
                      <Badge
                        key={i}
                        variant="secondary"
                        className="rounded-sm font-mono text-[11px]"
                      >
                        {u}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Node info & Link to Fleet Map */}
              <div className="flex items-center justify-between border-t pt-3 text-[11px]">
                <div className="text-muted-foreground">
                  <div className="font-medium text-foreground">{sec.node}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">
                    {sec.latency}
                  </div>
                </div>
                <Button asChild variant="ghost" size="xs">
                  <Link href={`/fleet-map?pit=${sec.pitId}`}>
                    <span>View Pit Live</span>
                    <ExternalLink className="size-3" />
                  </Link>
                </Button>
              </div>
            </DashboardCard>
          ))}

          {/* Clean filler cells so incomplete last row never exposes raw bg-border */}
          {filteredSectors.length % 2 !== 0 && (
            <div
              aria-hidden="true"
              className="hidden bg-background md:block xl:hidden"
            />
          )}
          {Array.from({
            length: (3 - (filteredSectors.length % 3)) % 3,
          }).map((_, i) => (
            <div
              key={`filler-xl-${i}`}
              aria-hidden="true"
              className="hidden bg-background xl:block"
            />
          ))}
        </div>
      </HairlineGrid>

      {/* Toast */}
      {toastMessage && (
        <AppToast
          title="Configuration Saved"
          message={toastMessage}
          onClose={() => setToastMessage(null)}
        />
      )}

      {/* Add Sector Dialog */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="gap-0 p-0 sm:max-w-lg">
          <DialogHeader className="bg-muted/30 pr-12">
            <div className="flex items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground">
                <Sliders className="size-4" />
              </div>
              <div>
                <DialogTitle className="text-sm font-medium">
                  Configure New Mining Sector
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Sets bench datum elevation and excavator quota.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleAddSectorSubmit}>
            <div className="space-y-3 p-5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Sector Code
                  </label>
                  <Input
                    type="text"
                    required
                    value={newSecCode}
                    onChange={(e) => setNewSecCode(e.target.value)}
                    className="font-mono text-xs font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Elevation Datum
                  </label>
                  <Input
                    type="text"
                    required
                    value={newSecDatum}
                    onChange={(e) => setNewSecDatum(e.target.value)}
                    className="font-mono text-xs font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                  Sector Name
                </label>
                <Input
                  type="text"
                  required
                  value={newSecName}
                  onChange={(e) => setNewSecName(e.target.value)}
                  className="text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Rock Stratum
                  </label>
                  <Input
                    type="text"
                    value={newSecStratum}
                    onChange={(e) => setNewSecStratum(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Strength (MPa)
                  </label>
                  <Input
                    type="text"
                    value={newSecMpa}
                    onChange={(e) => setNewSecMpa(e.target.value)}
                    className="font-mono text-xs font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                  Allocated Excavators (comma separated)
                </label>
                <Input
                  type="text"
                  value={newSecUnits}
                  onChange={(e) => setNewSecUnits(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddModal(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="cursor-pointer">
                Save Sector Configuration
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Import GeoTIFF Dialog */}
      <Dialog open={showImportModal} onOpenChange={setShowImportModal}>
        <DialogContent className="gap-0 p-0 sm:max-w-md">
          <DialogHeader className="bg-muted/30 pr-12">
            <div className="flex items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground">
                <Upload className="size-4" />
              </div>
              <div>
                <DialogTitle className="text-sm font-medium">
                  Import Mine Digital Elevation Model
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Supports GeoTIFF, Surpac .dtm, and Vulcan .00t
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleImportGeoTiff}>
            <div className="p-5 text-xs">
              <div className="cursor-pointer space-y-2 border border-dashed border-border bg-muted/30 p-6 text-center transition-colors hover:border-foreground/50">
                <FileCheck className="mx-auto size-7 text-foreground" />
                <div className="font-medium text-foreground">
                  Drag &amp; Drop Mine Plan or GeoTIFF
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Coordinate reference system: GDA2020 / MGA Zone 50
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowImportModal(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="cursor-pointer">
                Parse &amp; Sync DEM Elevation
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
