"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Activity,
  Check,
  CheckCircle2,
  Cpu,
  Eye,
  HardHat,
  MapPin,
  Mountain,
  Plus,
  Search,
  Trash2,
  Truck,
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
import { NativeSelect } from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface AssetRecord {
  id: string;
  model: string;
  vin: string;
  node: string;
  mac: string;
  site: string;
  status: "ACTIVE" | "STANDBY" | "MAINTENANCE";
  tier: string;
  hours: number;
}

const INITIAL_ASSETS: AssetRecord[] = [
  { id: "EX-04", model: "XCMG XE4000 Mining Shovel", vin: "XCMG-902-CN-64", node: "EDGE-XCMG-8829-PX", mac: "00:1A:2B:3C:4D:5E", site: "Sector 4 - North Pit Floor", status: "ACTIVE", tier: "Tier 4F", hours: 4210 },
  { id: "EX-12", model: "XCMG XE7000 Mining Excavator", vin: "XCMG-XE700-12", node: "EDGE-TC-9024-KM", mac: "00:25:96:FF:FE:12", site: "Sector 2 - West Wall Bench", status: "ACTIVE", tier: "Tier 4F", hours: 6840 },
  { id: "EX-17", model: "XCMG XE4000 Mining Shovel", vin: "XCMG-902-CN-17", node: "EDGE-TC-4412-MK", mac: "00:1A:2B:3C:4D:17", site: "Sector 2 - Deep Sump", status: "MAINTENANCE", tier: "Tier 4F", hours: 3890 },
  { id: "EX-27", model: "XCMG XE2000 Mining Excavator", vin: "XCMG-XE200-27", node: "EDGE-TC-3312-LH", mac: "00:1B:44:33:12:AA", site: "Sector 1 - North Pre-Strip", status: "ACTIVE", tier: "Tier 4F", hours: 5110 },
  { id: "EX-08", model: "XCMG XE1250 Mining Excavator", vin: "XCMG-XE1250-08", node: "EDGE-TC-7711-HT", mac: "00:1B:44:77:11:08", site: "Sector 4 - Waste Dump", status: "STANDBY", tier: "Tier 4F", hours: 8920 },
  { id: "EX-15", model: "XCMG XE2000 Mining Excavator", vin: "XCMG-XE200-15", node: "EDGE-TC-1520-QR", mac: "00:1B:44:15:20:QR", site: "Sector 3 - South Ramp", status: "ACTIVE", tier: "Tier 4F", hours: 4330 },
  { id: "EX-19", model: "XCMG XE950G Heavy Excavator", vin: "XCMG-XE950-19", node: "EDGE-TC-4402-HT", mac: "00:1B:44:02:89:94", site: "Sector 3 - Overburden", status: "ACTIVE", tier: "Tier 4", hours: 2350 },
  { id: "EX-31", model: "XCMG XE700D Heavy Excavator", vin: "XCMG-XE700-31", node: "EDGE-TC-4902-TX", mac: "00:1B:44:49:02:TX", site: "Sector 1 - South Cut", status: "ACTIVE", tier: "Tier 4F", hours: 1140 },
  { id: "EX-33", model: "XCMG XE7000 Mining Excavator", vin: "XCMG-XE700-33", node: "EDGE-TC-7733-PL", mac: "00:1B:44:77:33:PL", site: "Sector 3 - Deep East Highwall", status: "MAINTENANCE", tier: "Tier 4F", hours: 5120 },
  { id: "EX-41", model: "XCMG XE1250 Mining Excavator", vin: "XCMG-XE1250-41", node: "EDGE-TC-4109-TX", mac: "00:1B:44:41:09:TX", site: "Sector 4 - North Pit Floor", status: "ACTIVE", tier: "Tier 4F", hours: 7400 },
];

export default function RegistryPage() {
  const [activeTab, setActiveTab] = useState<"fleet" | "sectors">("fleet");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "STANDBY" | "MAINTENANCE"
  >("ALL");
  const [sectorFilter, setSectorFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [showModal, setShowModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<AssetRecord | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Form states for provisioning asset
  const [newId, setNewId] = useState("EX-53");
  const [newModel, setNewModel] = useState("XCMG XE4000 Mining Shovel");
  const [newVin, setNewVin] = useState("XCMG-AU-8053-CN");
  const [newSite, setNewSite] = useState("Sector 4 - North Pit Floor");
  const [newTier, setNewTier] = useState("Tier 4F");
  const [newNode, setNewNode] = useState("EDGE-TC-7053-HT");
  const [newMac, setNewMac] = useState("00:1B:44:53:11:AA");

  const [fleetAssets, setFleetAssets] = useState<AssetRecord[]>(() => {
    const base: AssetRecord[] = [...INITIAL_ASSETS];
    const models = [
      "XCMG XE4000 Mining Shovel",
      "XCMG XE7000 Mining Excavator",
      "XCMG XE2000 Mining Excavator",
      "XCMG XE1250 Mining Excavator",
      "XCMG XE950G Heavy Excavator",
      "XCMG XE700D Heavy Excavator",
    ];
    const sites = [
      "Sector 4 - North Pit Floor",
      "Sector 2 - West Wall Bench",
      "Sector 1 - North Pre-Strip",
      "Sector 3 - Deep East Highwall",
    ];

    for (let i = 1; i <= 52; i++) {
      const id = `EX-${i < 10 ? "0" + i : i}`;
      if (base.some((a) => a.id === id)) continue;

      base.push({
        id,
        model: models[i % models.length],
        vin: `XCMG-AU-${8000 + i}-CN`,
        node: `EDGE-TC-${7000 + i}-HT`,
        mac: `00:1B:44:${((i * 7) % 90) + 10}:${((i * 3) % 90) + 10}:AA`,
        site: sites[i % sites.length],
        status:
          i % 12 === 0 ? "MAINTENANCE" : i % 7 === 0 ? "STANDBY" : "ACTIVE",
        tier: "Tier 4F",
        hours: 1200 + i * 140,
      });
    }

    base.sort((a, b) => a.id.localeCompare(b.id));
    return base;
  });

  // Load and save from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("terracortex_registered_assets");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setFleetAssets(parsed);
        }
      }
    } catch (e) {
      console.error("Local storage load error", e);
    }
  }, []);

  const saveAssets = (updated: AssetRecord[]) => {
    setFleetAssets(updated);
    try {
      localStorage.setItem(
        "terracortex_registered_assets",
        JSON.stringify(updated)
      );
    } catch (e) {
      console.error("Local storage save error", e);
    }
  };

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newId.trim()) return;

    if (
      fleetAssets.some(
        (a) => a.id.toLowerCase() === newId.trim().toLowerCase()
      )
    ) {
      alert(`Asset callsign ${newId} already exists in registry!`);
      return;
    }

    const createdRecord: AssetRecord = {
      id: newId.trim().toUpperCase(),
      model: newModel,
      vin:
        newVin.trim() ||
        `XCMG-AU-${Math.floor(1000 + Math.random() * 9000)}-CN`,
      node:
        newNode.trim() ||
        `EDGE-TC-${Math.floor(1000 + Math.random() * 9000)}-HT`,
      mac: newMac.trim() || "00:1B:44:AA:BB:CC",
      site: newSite,
      status: "ACTIVE",
      tier: newTier,
      hours: 0,
    };

    const nextList = [createdRecord, ...fleetAssets];
    saveAssets(nextList);

    setSuccessToast(
      `Excavator ${createdRecord.id} provisioned and connected to ${createdRecord.node}!`
    );
    setTimeout(() => setSuccessToast(null), 4000);

    const nextNum = parseInt(newId.replace(/[^0-9]/g, "")) || 53;
    setNewId(`EX-${nextNum + 1}`);
    setNewVin(`XCMG-AU-${8000 + nextNum + 1}-CN`);
    setNewNode(`EDGE-TC-${7000 + nextNum + 1}-HT`);
    setShowModal(false);
  };

  const handleDeleteAsset = (id: string) => {
    if (
      confirm(`Decommission and remove excavator ${id} from fleet registry?`)
    ) {
      const filtered = fleetAssets.filter((a) => a.id !== id);
      saveAssets(filtered);
      setSuccessToast(`Excavator ${id} decommissioned.`);
      setTimeout(() => setSuccessToast(null), 3000);
    }
  };

  const sectors = [
    {
      code: "SEC-PIL-04A • BENCH 12B",
      name: "Pilbara Sector 4 - North Pit Floor",
      status: "ACTIVE EXTRACTION",
      tone: "nominal" as const,
      datum: "-140.40m RL",
      step: "Step interval: 12.0m",
      stratum: "Dense Basalt",
      stratumRisk: "184 MPa (High Compressive Wear)",
      units: ["EX-04", "EX-08", "EX-41"],
      capacity: "14 Excavators • 92% Capacity",
      node: "Node-04 Starlink Mesh",
      latency: "42ms • 99.8% Link",
    },
    {
      code: "SEC-PIL-02B • BENCH 09A",
      name: "Pilbara Sector 2 - West Wall Bench",
      status: "ACTIVE EXTRACTION",
      tone: "nominal" as const,
      datum: "-110.00m RL",
      step: "Step interval: 12.0m",
      stratum: "Banded Iron Formation",
      stratumRisk: "145 MPa (Elevated Radial Shock)",
      units: ["EX-12", "EX-17"],
      capacity: "8 Excavators • 75% Capacity",
      node: "Node-02 Starlink Mesh",
      latency: "38ms • 99.9% Link",
    },
    {
      code: "SEC-PIL-01A • BENCH 06C",
      name: "Pilbara Sector 1 - North Pre-Strip",
      status: "ACTIVE EXTRACTION",
      tone: "nominal" as const,
      datum: "-85.00m RL",
      step: "Step interval: 10.0m",
      stratum: "Quartzite Vein & Siltstone",
      stratumRisk: "138 MPa (Moderate Wear)",
      units: ["EX-27", "EX-31"],
      capacity: "10 Excavators • 60% Capacity",
      node: "Node-01 Starlink Mesh",
      latency: "35ms • 100% Link",
    },
    {
      code: "SEC-PIL-03C • SUMP 15",
      name: "Pilbara Sector 3 - Deep East Highwall",
      status: "MONITORED",
      tone: "warning" as const,
      datum: "-168.20m RL",
      step: "Step interval: 15.0m",
      stratum: "Pyrite Shale & Chert",
      stratumRisk: "162 MPa (Geotech Slope Watch)",
      units: ["EX-15", "EX-19", "EX-33"],
      capacity: "6 Excavators • 50% Capacity",
      node: "Node-03 Starlink Mesh",
      latency: "44ms • 99.4% Link",
    },
  ];

  // Filtering Logic
  const filteredAssets = useMemo(() => {
    return fleetAssets.filter((a) => {
      const matchSearch =
        a.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.vin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.site.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus = statusFilter === "ALL" || a.status === statusFilter;
      const matchSector =
        sectorFilter === "ALL" ||
        a.site.toLowerCase().includes(sectorFilter.toLowerCase());

      return matchSearch && matchStatus && matchSector;
    });
  }, [fleetAssets, searchQuery, statusFilter, sectorFilter]);

  // Pagination Logic
  const totalPages = Math.max(1, Math.ceil(filteredAssets.length / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const paginatedAssets = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAssets.slice(start, start + pageSize);
  }, [filteredAssets, currentPage, pageSize]);

  const activeCount = fleetAssets.filter((a) => a.status === "ACTIVE").length;
  const standbyCount = fleetAssets.filter((a) => a.status === "STANDBY").length;
  const maintenanceCount = fleetAssets.filter(
    (a) => a.status === "MAINTENANCE"
  ).length;

  return (
    <div className="pb-8">
      <HairlineGrid className="sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Header Card */}
        <PageHeaderCard
          eyebrow="Enterprise Fleet Master Data & Mine Geometry"
          title={
            <span className="inline-flex items-center gap-2">
              <HardHat className="size-4 text-muted-foreground" />
              Fleet Assets &amp; Pit Sector Registry
            </span>
          }
          description="Centralized provisioning ledger for heavy mining shovels, IoT telemetry gateways, and open-pit geotechnical datums."
          actions={
            <Button
              type="button"
              size="sm"
              onClick={() => setShowModal(true)}
              className="cursor-pointer"
            >
              <Plus className="size-3.5" />
              Provision New Excavator
            </Button>
          }
        />

        {/* 2. Top Summary KPI Cards */}
        <KpiCard
          label="Total Provisioned Fleet"
          value={fleetAssets.length}
          suffix="Excavators"
          footer={
            <span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {activeCount} Active
              </span>{" "}
              &bull; {standbyCount} Standby &bull; {maintenanceCount} PM
            </span>
          }
        />

        <KpiCard
          label="IoT Telemetry Gateways"
          value={`${fleetAssets.length} / ${fleetAssets.length}`}
          suffix="Nodes"
          footer="100% CAN-Bus J1939 Edge Synced"
        />

        <KpiCard
          label="Active Mining Pits & Sectors"
          value={4}
          suffix="Sectors"
          footer="Pilbara Iron Complex (-168m RL Max)"
        />

        <KpiCard
          label="Starlink LEO Mesh Uplink"
          value="99.8%"
          valueClassName="text-emerald-600 dark:text-emerald-400"
          suffix="Uptime"
          footer="Mean Telemetry Latency: 42ms"
        />

        {/* 3. Main Master View: Tabs Navigation */}
        <DashboardCard className="col-span-full gap-0 p-0">
          <div
            role="tablist"
            className="flex flex-wrap items-center gap-1 border-b bg-muted/20 px-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "fleet"}
              onClick={() => setActiveTab("fleet")}
              className={cn(
                "-mb-px inline-flex cursor-pointer items-center gap-2 border-b-2 px-3 py-3 text-xs font-medium transition-colors",
                activeTab === "fleet"
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Truck className="size-3.5" />
              <span>Fleet Asset Registry ({fleetAssets.length} Units)</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "sectors"}
              onClick={() => setActiveTab("sectors")}
              className={cn(
                "-mb-px inline-flex cursor-pointer items-center gap-2 border-b-2 px-3 py-3 text-xs font-medium transition-colors",
                activeTab === "sectors"
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Mountain className="size-3.5" />
              <span>Pit Geometry &amp; Geotech Sectors (4)</span>
            </button>
          </div>

          {/* Tab 1: Fleet Table with Filters and Pagination */}
          {activeTab === "fleet" && (
            <div>
              {/* Filter & Search Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/20 px-5 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <SegmentedTabs
                    value={statusFilter}
                    onChange={(v) => {
                      setStatusFilter(v);
                      setCurrentPage(1);
                    }}
                    items={[
                      { value: "ALL", label: "All", count: fleetAssets.length },
                      {
                        value: "ACTIVE",
                        label: "Active",
                        count: activeCount,
                        dotClassName: "bg-emerald-500",
                      },
                      {
                        value: "STANDBY",
                        label: "Standby",
                        count: standbyCount,
                        dotClassName: "bg-amber-500",
                      },
                      {
                        value: "MAINTENANCE",
                        label: "Maintenance",
                        count: maintenanceCount,
                        dotClassName: "bg-rose-500",
                      },
                    ]}
                  />

                  <NativeSelect
                    id="registry-sector-filter"
                    aria-label="Filter by sector"
                    value={sectorFilter}
                    onChange={(e) => {
                      setSectorFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-7 text-xs"
                  >
                    <option value="ALL">All Sectors &amp; Pits</option>
                    <option value="Sector 1">Sector 1 (North Pre-Strip)</option>
                    <option value="Sector 2">Sector 2 (West Wall Bench)</option>
                    <option value="Sector 3">
                      Sector 3 (Deep East Highwall)
                    </option>
                    <option value="Sector 4">Sector 4 (North Pit Floor)</option>
                  </NativeSelect>
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="text"
                    id="registry-asset-search"
                    aria-label="Search fleet assets"
                    placeholder="Search callsign, model, VIN..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-7 w-60 pl-8 text-xs"
                  />
                </div>
              </div>

              {/* Table */}
              <Table className="text-xs">
                <TableCaption className="sr-only">
                  Fleet master registry table of provisioned excavator assets.
                </TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="ps-6 text-[11px] text-muted-foreground">
                      Machine ID
                    </TableHead>
                    <TableHead className="text-[11px] text-muted-foreground">
                      OEM Model &amp; Emission
                    </TableHead>
                    <TableHead className="text-[11px] text-muted-foreground">
                      Assigned Pit Sector
                    </TableHead>
                    <TableHead className="text-[11px] text-muted-foreground">
                      Operating Hours
                    </TableHead>
                    <TableHead className="text-[11px] text-muted-foreground">
                      Operating Status
                    </TableHead>
                    <TableHead className="pe-6 text-right text-[11px] text-muted-foreground">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedAssets.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-12 text-center text-xs text-muted-foreground"
                      >
                        No fleet assets matched your search and filter criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedAssets.map((asset) => {
                      const statusTone =
                        asset.status === "ACTIVE"
                          ? "nominal"
                          : asset.status === "STANDBY"
                            ? "warning"
                            : "critical";

                      return (
                        <TableRow key={asset.id} className="h-12">
                          <TableCell className="ps-6 font-mono text-sm font-medium text-foreground">
                            {asset.id}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium text-foreground">
                              {asset.model}
                            </div>
                            <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                              {asset.tier} Emission &bull; VIN: {asset.vin}
                            </div>
                          </TableCell>
                          <TableCell className="text-foreground">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                              <span>{asset.site}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono font-medium text-foreground tabular-nums">
                            {asset.hours.toLocaleString("en-US")}h
                          </TableCell>
                          <TableCell>
                            <StatusBadge
                              tone={statusTone}
                              dot
                              className="font-mono text-[10px]"
                            >
                              {asset.status}
                            </StatusBadge>
                          </TableCell>
                          <TableCell className="pe-6 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => setSelectedAsset(asset)}
                                title="View complete telemetry, edge gateway, and chassis specifications"
                                className="cursor-pointer"
                              >
                                <Eye className="size-3" />
                                Details
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                onClick={() => handleDeleteAsset(asset.id)}
                                title="Decommission Asset"
                                aria-label={`Decommission ${asset.id}`}
                                className="cursor-pointer text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>

              {/* Pagination Controls */}
              <div className="flex flex-col items-center justify-between gap-3 border-t bg-muted/20 px-6 py-3 text-xs text-muted-foreground sm:flex-row">
                <div className="flex items-center gap-2">
                  <span>
                    Showing{" "}
                    <strong className="font-medium text-foreground tabular-nums">
                      {filteredAssets.length === 0
                        ? 0
                        : (currentPage - 1) * pageSize + 1}
                    </strong>{" "}
                    to{" "}
                    <strong className="font-medium text-foreground tabular-nums">
                      {Math.min(currentPage * pageSize, filteredAssets.length)}
                    </strong>{" "}
                    of{" "}
                    <strong className="font-medium text-foreground tabular-nums">
                      {filteredAssets.length}
                    </strong>{" "}
                    assets
                  </span>
                  <span className="text-border">|</span>
                  <span>Rows:</span>
                  <NativeSelect
                    id="registry-page-size"
                    aria-label="Rows per page"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="h-7 text-xs"
                  >
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </NativeSelect>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="cursor-pointer"
                  >
                    Previous
                  </Button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (p) =>
                        p === 1 ||
                        p === totalPages ||
                        Math.abs(p - currentPage) <= 1
                    )
                    .map((pageNum, idx, arr) => (
                      <React.Fragment key={pageNum}>
                        {idx > 0 && arr[idx - 1] !== pageNum - 1 && (
                          <span className="px-1 text-muted-foreground">...</span>
                        )}
                        <Button
                          type="button"
                          size="icon-xs"
                          variant={
                            currentPage === pageNum ? "default" : "outline"
                          }
                          onClick={() => setCurrentPage(pageNum)}
                          className="cursor-pointer font-mono text-xs tabular-nums"
                        >
                          {pageNum}
                        </Button>
                      </React.Fragment>
                    ))}

                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="cursor-pointer"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Pit Sectors Grid */}
          {activeTab === "sectors" && (
            <div className="grid grid-cols-1 gap-px bg-border md:grid-cols-2">
              {sectors.map((sec, idx) => (
                <DashboardCard key={idx} className="gap-3 p-5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-muted-foreground uppercase">
                      {sec.code}
                    </span>
                    <StatusBadge tone={sec.tone} className="font-mono text-[10px]">
                      {sec.status}
                    </StatusBadge>
                  </div>
                  <h3 className="font-heading text-base font-medium text-foreground">
                    {sec.name}
                  </h3>

                  <div className="grid grid-cols-2 gap-px bg-border p-px">
                    <div className="bg-muted/30 p-3">
                      <div className="font-mono text-[10px] text-muted-foreground uppercase">
                        Bench Elevation Datum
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
                        Rock Stratum / Geotech
                      </div>
                      <div className="mt-0.5 text-sm font-medium text-foreground">
                        {sec.stratum}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {sec.stratumRisk}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex justify-between text-[11px] text-muted-foreground">
                      <span className="font-mono uppercase">
                        Allocated Excavator Assets
                      </span>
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

                  <div className="flex items-center justify-between border-t pt-3 text-[11px] text-muted-foreground">
                    <span>
                      {sec.node} &bull; {sec.latency}
                    </span>
                    <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="size-3.5" /> Mesh Synced
                    </span>
                  </div>
                </DashboardCard>
              ))}
            </div>
          )}
        </DashboardCard>
      </HairlineGrid>

      {/* Success Notification Toast */}
      {successToast && (
        <AppToast
          title="Registry Updated"
          message={successToast}
          onClose={() => setSuccessToast(null)}
        />
      )}

      {/* ASSET SPECIFICATION & TELEMETRY DETAILS DIALOG */}
      <Dialog
        open={Boolean(selectedAsset)}
        onOpenChange={(open) => !open && setSelectedAsset(null)}
      >
        <DialogContent className="gap-0 p-0 sm:max-w-xl">
          {selectedAsset && (
            <>
              <DialogHeader className="bg-muted/30 pr-12">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 shrink-0 items-center justify-center rounded-lg border bg-background px-2.5 font-mono text-xs font-semibold whitespace-nowrap text-foreground">
                    {selectedAsset.id}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <DialogTitle className="text-sm font-medium">
                        {selectedAsset.id} &bull; Asset Master Specification
                      </DialogTitle>
                      <StatusBadge
                        tone={
                          selectedAsset.status === "ACTIVE"
                            ? "nominal"
                            : selectedAsset.status === "STANDBY"
                              ? "warning"
                              : "critical"
                        }
                        className="font-mono text-[10px]"
                      >
                        {selectedAsset.status}
                      </StatusBadge>
                    </div>
                    <DialogDescription className="text-xs">
                      {selectedAsset.model}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="max-h-[70vh] space-y-3 overflow-y-auto p-5 text-xs">
                {/* 1. Mechanical & Chassis Identity */}
                <div className="space-y-2.5 border bg-muted/30 p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground uppercase">
                    <Truck className="size-3.5 text-foreground" />
                    <span>Mechanical Chassis &amp; Powertrain</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Chassis VIN / Serial
                      </span>
                      <span className="font-mono font-medium text-foreground">
                        {selectedAsset.vin}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Cumulative Engine Hours
                      </span>
                      <span className="font-mono font-medium text-foreground tabular-nums">
                        {selectedAsset.hours.toLocaleString("en-US")} Operating
                        Hours
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Emission Compliance
                      </span>
                      <span className="font-medium text-foreground">
                        {selectedAsset.tier} (EPA Clean Tier)
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Payload Capacity
                      </span>
                      <span className="font-medium text-foreground">
                        Mining Shovel Duty Cycle
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Geotechnical Pit Assignment */}
                <div className="space-y-2.5 border bg-muted/30 p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground uppercase">
                    <MapPin className="size-3.5 text-foreground" />
                    <span>Geotechnical Pit Allocation</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Assigned Sector
                      </span>
                      <span className="font-medium text-foreground">
                        {selectedAsset.site}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Elevation Datum Reference
                      </span>
                      <span className="font-mono font-medium text-foreground">
                        -140.40m to -168.0m RL
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3. IoT Edge Gateway Hardware */}
                <div className="space-y-2.5 border bg-muted/30 p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground uppercase">
                    <Cpu className="size-3.5 text-foreground" />
                    <span>IoT Edge Telemetry Gateway (SAE J1939 CAN-Bus)</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Edge Gateway Node ID
                      </span>
                      <span className="font-mono font-medium text-foreground">
                        {selectedAsset.node}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Hardware MAC Address
                      </span>
                      <span className="font-mono font-medium text-foreground">
                        {selectedAsset.mac}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Telemetry Ingestion Rate
                      </span>
                      <span className="font-medium text-foreground">
                        10 Hz Wavelet Telemetry Stream
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Satellite Link
                      </span>
                      <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="size-3" /> Starlink LEO Mesh
                        Online
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter className="sm:justify-between">
                <div className="flex items-center gap-2">
                  <Button asChild size="sm">
                    <Link href={`/diagnostics?unit=${selectedAsset.id}`}>
                      <Activity className="size-3.5" />
                      Open Diagnostics
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/fleet-map">
                      <MapPin className="size-3.5" />
                      View Pit Map
                    </Link>
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedAsset(null)}
                  className="cursor-pointer"
                >
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* PROVISIONING DIALOG */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="gap-0 p-0 sm:max-w-lg">
          <DialogHeader className="bg-muted/30 pr-12">
            <div className="flex items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground">
                <HardHat className="size-4" />
              </div>
              <div>
                <DialogTitle className="text-sm font-medium">
                  Provision Asset into Fleet Ledger
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Registers machine chassis, engine tier, and binds IoT
                  telemetry node.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleCreateAsset}>
            <div className="space-y-3 p-5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Asset Call Sign
                  </label>
                  <Input
                    type="text"
                    required
                    value={newId}
                    onChange={(e) => setNewId(e.target.value)}
                    placeholder="e.g. EX-53"
                    className="font-mono text-xs font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Emission Tier
                  </label>
                  <NativeSelect
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value)}
                    className="text-xs"
                  >
                    <option value="Tier 4F">
                      Tier 4 Final (EPA / EU Stage V)
                    </option>
                    <option value="Tier 4">Tier 4 Interim</option>
                    <option value="Tier 2">Tier 2 Heavy Mine Duty</option>
                  </NativeSelect>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                  Machine Heavy Model
                </label>
                <NativeSelect
                  value={newModel}
                  onChange={(e) => setNewModel(e.target.value)}
                  className="text-xs"
                >
                  <option value="XCMG XE4000 Mining Shovel">
                    XCMG XE4000 Mining Shovel (400 Ton)
                  </option>
                  <option value="XCMG XE7000 Mining Excavator">
                    XCMG XE7000 Mining Excavator (700 Ton)
                  </option>
                  <option value="XCMG XE2000 Mining Excavator">
                    XCMG XE2000 Mining Excavator (200 Ton)
                  </option>
                  <option value="XCMG XE1250 Mining Excavator">
                    XCMG XE1250 Mining Excavator (125 Ton)
                  </option>
                  <option value="XCMG XE950G Heavy Excavator">
                    XCMG XE950G Heavy Excavator (95 Ton)
                  </option>
                  <option value="XCMG XE700D Heavy Excavator">
                    XCMG XE700D Heavy Excavator (70 Ton)
                  </option>
                </NativeSelect>
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                  Assigned Mining Sector
                </label>
                <NativeSelect
                  value={newSite}
                  onChange={(e) => setNewSite(e.target.value)}
                  className="text-xs"
                >
                  <option value="Sector 4 - North Pit Floor">
                    Sector 4 - North Pit Floor (-140m RL)
                  </option>
                  <option value="Sector 2 - West Wall Bench">
                    Sector 2 - West Wall Bench (-110m RL)
                  </option>
                  <option value="Sector 1 - North Pre-Strip">
                    Sector 1 - North Pre-Strip (-85m RL)
                  </option>
                  <option value="Sector 3 - Deep East Highwall">
                    Sector 3 - Deep East Highwall (-168m RL)
                  </option>
                </NativeSelect>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Chassis VIN Number
                  </label>
                  <Input
                    type="text"
                    value={newVin}
                    onChange={(e) => setNewVin(e.target.value)}
                    placeholder="XCMG-AU-8053-CN"
                    className="font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Edge IoT Node Identifier
                  </label>
                  <Input
                    type="text"
                    value={newNode}
                    onChange={(e) => setNewNode(e.target.value)}
                    placeholder="EDGE-TC-7053-HT"
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[10px] text-muted-foreground uppercase">
                  Edge Hardware MAC Address
                </label>
                <Input
                  type="text"
                  value={newMac}
                  onChange={(e) => setNewMac(e.target.value)}
                  placeholder="00:1B:44:53:11:AA"
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowModal(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="cursor-pointer">
                <Check className="size-3.5" />
                Provision &amp; Save Asset
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
