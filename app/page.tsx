"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  HardHat,
  HeartPulse,
  Sparkles,
} from "lucide-react";

import CopilotAgentModal from "@/components/CopilotAgentModal";
import WorkOrderModal from "@/components/WorkOrderModal";
import { DashboardCard } from "@/components/dashboard-card";
import { AppToast } from "@/components/shared/app-toast";
import { HairlineGrid } from "@/components/shared/hairline-grid";
import { KpiCard } from "@/components/shared/kpi-card";
import { PageHeaderCard } from "@/components/shared/page-header-card";
import { SegmentedTabs } from "@/components/shared/segmented-tabs";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTelemetry } from "@/context/TelemetryContext";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { telemetry, isStreaming, pitScope, setPitScope } = useTelemetry();
  const [modalOpen, setModalOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [targetUnit, setTargetUnit] = useState("EX-04");
  const [copilotPrefill, setCopilotPrefill] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [customAssetCount, setCustomAssetCount] = useState(0);

  // Real-time synchronization of units that have an active Work Order & completed services
  const [dispatchedUnits, setDispatchedUnits] = useState<
    Record<
      string,
      {
        id: string;
        time: string;
        rig: string;
        approved: boolean;
        completed: boolean;
      }
    >
  >({});
  const [completedUnits, setCompletedUnits] = useState<string[]>([]);
  const [filterMode, setFilterMode] = useState<
    "all" | "pending" | "staged" | "dispatched"
  >("all");

  useEffect(() => {
    try {
      localStorage.removeItem("terracortex_completed_units");
      setCompletedUnits([]);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const fetchDispatchedWorkOrders = async () => {
    try {
      const res = await fetch("/api/work-orders");
      if (res.ok) {
        const data = await res.json();
        const map: Record<
          string,
          {
            id: string;
            time: string;
            rig: string;
            approved: boolean;
            completed: boolean;
          }
        > = {};
        const compList: string[] = [];
        data.workOrders?.forEach((wo: any) => {
          if (wo.unit) {
            const isCompleted = wo.technicianNotes === "COMPLETED";
            const isApproved = Boolean(wo.approved);
            if (isCompleted) compList.push(wo.unit);

            if (!map[wo.unit] || isApproved || isCompleted) {
              map[wo.unit] = {
                id: wo.id,
                time: wo.time || "Recent",
                rig: wo.assignedRig || "Mobile Rig",
                approved: isApproved,
                completed: isCompleted,
              };
            }
          }
        });
        setDispatchedUnits(map);
        if (compList.length > 0) {
          setCompletedUnits((prev) => Array.from(new Set([...prev, ...compList])));
        }
      }
    } catch (e) {
      console.error("Failed to load dispatched WOs:", e);
    }
  };

  useEffect(() => {
    fetchDispatchedWorkOrders();
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("terracortex_registered_assets");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const extraUnits = parsed.filter((a: any) => {
            const num = parseInt(String(a?.id ?? "").replace(/[^0-9]/g, ""), 10);
            return Number.isNaN(num) || num > 52;
          }).length;
          setCustomAssetCount(extraUnits);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const openWorkOrder = (unitId: string) => {
    setTargetUnit(unitId);
    setModalOpen(true);
  };
  void openWorkOrder;
  void isStreaming;

  const ex04 = telemetry?.units?.["EX-04"];
  const isEx04Completed =
    completedUnits.includes("EX-04") || dispatchedUnits["EX-04"]?.completed;
  const ex04Cmsi = isEx04Completed ? 38.0 : (ex04?.cmsi ?? 45.0);
  const ex04Pressure = isEx04Completed
    ? 18.0
    : (ex04?.hydraulic_pressure_mpa ?? 18.0);
  const isEx04Critical =
    !isEx04Completed && (ex04?.status === "CRITICAL" || ex04Cmsi >= 88);
  const isEx04Warning =
    !isEx04Completed &&
    !isEx04Critical &&
    (ex04?.status === "WARNING" || ex04Cmsi >= 68);

  interface QueueRow {
    id: string;
    pitId: "pit-4" | "pit-2" | "pit-1" | "pit-3";
    pitLabel: string;
    isLiveSimulation?: boolean;
    model: string;
    operator: string;
    cmsi: number;
    primaryAnomaly: string;
    anomalyDetail: string;
    hours: string;
    isCritical: boolean;
    dotColor: string;
  }

  const rawQueue: QueueRow[] = [
    {
      id: "EX-04",
      pitId: "pit-4",
      pitLabel: "Pit 4 Floor (-140m RL)",
      isLiveSimulation: true,
      model: "XCMG XE4000 Mining Shovel",
      operator: "M. Kowalski",
      cmsi: ex04Cmsi,
      primaryAnomaly: isEx04Completed
        ? "Service Completed (Nominal)"
        : ex04?.primary_anomaly ||
          (isEx04Critical
            ? "Hydraulic Cavitation Anomaly"
            : isEx04Warning
              ? "Elevated Hydraulic Load"
              : "Normal Operating Envelope"),
      anomalyDetail: isEx04Completed
        ? "Field rig service verified"
        : ex04?.anomaly_detail ||
          (isEx04Critical
            ? `Relief pressure spike (${ex04Pressure} MPa) on 184 MPa Basalt`
            : `Nominal operating envelope (${ex04Pressure} MPa)`),
      hours: "4,210",
      isCritical: isEx04Critical,
      dotColor: isEx04Critical
        ? "bg-rose-500"
        : isEx04Warning
          ? "bg-amber-500"
          : "bg-emerald-500",
    },
    {
      id: "EX-17",
      pitId: "pit-2",
      pitLabel: "Pit 2 Deep Sump (-45m RL)",
      model: "XCMG XE4000 Mining Shovel",
      operator: "A. Weber",
      cmsi: 95.2,
      primaryAnomaly: "Main Relief Valve Flutter & Surge",
      anomalyDetail: "155 Hz acoustic valve resonance & pressure surge",
      hours: "3,890",
      isCritical: true,
      dotColor: "bg-rose-500",
    },
    {
      id: "EX-33",
      pitId: "pit-3",
      pitLabel: "Pit 3 East Highwall (-210m RL)",
      model: "XCMG XE7000 Mining Excavator",
      operator: "P. Santos",
      cmsi: 94.4,
      primaryAnomaly: "Slew Pinion Gearbox Contact Shock",
      anomalyDetail: "138 Hz harmonic pinion contact shock & gear tooth stress",
      hours: "5,120",
      isCritical: true,
      dotColor: "bg-rose-500",
    },
    {
      id: "EX-12",
      pitId: "pit-2",
      pitLabel: "Pit 2 West Bench (-45m RL)",
      model: "XCMG XE7000 Mining Excavator",
      operator: "R. Chen",
      cmsi: 93.8,
      primaryAnomaly: "Slew Bearing Heavy Harmonic Shock",
      anomalyDetail: "Critical vibration peak 5.8 kHz harmonic on -140m grade",
      hours: "6,840",
      isCritical: true,
      dotColor: "bg-rose-500",
    },
    {
      id: "EX-19",
      pitId: "pit-3",
      pitLabel: "Pit 3 Overburden (-210m RL)",
      model: "XCMG XE950G Heavy Excavator",
      operator: "D. Vance",
      cmsi: 92.1,
      primaryAnomaly: "Hydraulic Return Line Pressure Wave",
      anomalyDetail:
        "Differential backpressure surge 31.4 MPa in overburden zone",
      hours: "2,350",
      isCritical: true,
      dotColor: "bg-rose-500",
    },
    {
      id: "EX-08",
      pitId: "pit-4",
      pitLabel: "Pit 4 Waste Dump (-60m RL)",
      model: "XCMG XE1250 Mining Excavator",
      operator: "S. Tanaka",
      cmsi: 91.5,
      primaryAnomaly: "Oil Cooler Radiator Thermal Spike",
      anomalyDetail: "Severe thermal excursion 98.4°C exceeding relief limit",
      hours: "8,920",
      isCritical: true,
      dotColor: "bg-rose-500",
    },
    {
      id: "EX-27",
      pitId: "pit-1",
      pitLabel: "Pit 1 North Cut (+80m RL)",
      model: "XCMG XE2000 Mining Excavator",
      operator: "J. Botha",
      cmsi: 90.6,
      primaryAnomaly: "Cylinder Flow Bypass Rupture Hazard",
      anomalyDetail: "Internal leakage flow 18.2 L/min across boom seals",
      hours: "5,110",
      isCritical: true,
      dotColor: "bg-rose-500",
    },
    {
      id: "EX-31",
      pitId: "pit-1",
      pitLabel: "Pit 1 South Cut (+80m RL)",
      model: "XCMG XE700D Heavy Excavator",
      operator: "K. Mensah",
      cmsi: 90.2,
      primaryAnomaly: "Main Pump Delivery Pressure Spike",
      anomalyDetail: "Pressure line excursion 33.8 MPa under hard bucket stall",
      hours: "1,140",
      isCritical: true,
      dotColor: "bg-rose-500",
    },
  ];

  // Process completed units so they return to nominal operating state
  const processedQueue: QueueRow[] = rawQueue.map((u) => {
    const isDone =
      completedUnits.includes(u.id) || dispatchedUnits[u.id]?.completed;
    if (isDone) {
      return {
        ...u,
        cmsi: Math.min(u.cmsi, 38.0),
        primaryAnomaly: "Nominal Operating Envelope",
        anomalyDetail: "Service completed & verified by Mobile Rig",
        isCritical: false,
        dotColor: "bg-emerald-500",
      };
    }
    return u;
  });

  // Scope & Dispatch status filtering
  const scopedRaw =
    pitScope === "ALL"
      ? processedQueue
      : processedQueue.filter((u) => u.pitId === pitScope);

  const stagedCount = scopedRaw.filter(
    (u) => dispatchedUnits[u.id] && !dispatchedUnits[u.id].approved
  ).length;
  const enRouteCount = scopedRaw.filter(
    (u) => dispatchedUnits[u.id] && dispatchedUnits[u.id].approved
  ).length;
  const totalActiveWOs = stagedCount + enRouteCount;
  void totalActiveWOs;

  // Real synchronized fleet metrics derived from actual telemetry & unit states
  const totalFleetUnits =
    pitScope === "ALL"
      ? (telemetry?.total_units ?? 52) + customAssetCount
      : scopedRaw.length;

  const criticalUnitsCount = scopedRaw.filter(
    (u) =>
      u.cmsi >= 90 &&
      !completedUnits.includes(u.id) &&
      !dispatchedUnits[u.id]?.completed
  ).length;

  const elevatedUnitsCount = scopedRaw.filter(
    (u) =>
      u.cmsi >= 70 &&
      u.cmsi < 90 &&
      !completedUnits.includes(u.id) &&
      !dispatchedUnits[u.id]?.completed
  ).length;

  const totalActiveAnomalies = criticalUnitsCount + elevatedUnitsCount;

  const activeFleetCount = Math.max(0, totalFleetUnits - criticalUnitsCount);
  const fleetUtilizationRate =
    totalFleetUnits > 0
      ? ((activeFleetCount / totalFleetUnits) * 100).toFixed(1)
      : "100.0";

  const averageStressIndex =
    scopedRaw.length > 0
      ? scopedRaw.reduce((sum, u) => sum + u.cmsi, 0) / scopedRaw.length
      : 38.0;

  const dynamicFleetHealth = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        (100 -
          averageStressIndex * 0.44 +
          (criticalUnitsCount === 0 ? 9 : 0)) *
          10
      ) / 10
    )
  );

  const filteredByDispatch = scopedRaw.filter((u) => {
    const isDone =
      completedUnits.includes(u.id) || dispatchedUnits[u.id]?.completed;
    const info = isDone ? null : dispatchedUnits[u.id];
    if (filterMode === "pending") return !isDone && !info && u.cmsi >= 70;
    if (filterMode === "staged") return Boolean(info && !info.approved);
    if (filterMode === "dispatched") return Boolean(info && info.approved);
    return true;
  });

  const queueData = [...filteredByDispatch]
    .sort((a, b) => b.cmsi - a.cmsi)
    .map((item, idx) => {
      const isDone =
        completedUnits.includes(item.id) ||
        dispatchedUnits[item.id]?.completed;
      return {
        ...item,
        rank: `#0${idx + 1}`,
        dispatchInfo: isDone ? null : dispatchedUnits[item.id] || null,
      };
    });

  return (
    <div className="pb-8">
      <HairlineGrid className="md:grid-cols-3">
        {/* 1. Header Card */}
        <PageHeaderCard
          eyebrow={
            <>
              <span>OPERATIONS DISPATCH &bull; SEVERITY-WEIGHTED QUEUE</span>
              {pitScope !== "ALL" && (
                <Badge variant="secondary" className="font-mono text-[10px]">
                  Scoped to {pitScope.toUpperCase()}
                </Badge>
              )}
            </>
          }
          title={
            pitScope === "ALL"
              ? "Site-Wide Fleet Overview & Priority Queue"
              : `Pit ${pitScope.replace("pit-", "")} Operations & Priority Queue`
          }
          description={
            <div className="flex flex-wrap items-center gap-2">
              <span>
                {pitScope === "ALL"
                  ? "Global Fleet Monitoring (52 Units across 4 Pits)"
                  : "Focused Pit Domain · Managed by Sector Foreman"}
              </span>
              {pitScope !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setPitScope("ALL")}
                  className="cursor-pointer font-medium text-foreground underline underline-offset-4"
                >
                  Reset to Site-Wide &rarr;
                </button>
              )}
            </div>
          }
        />

        {/* 2. Three Synchronized KPI Cards */}
        <KpiCard
          label="Active Fleet"
          value={activeFleetCount}
          suffix={`/ ${totalFleetUnits} units`}
          icon={<HardHat />}
          footer={
            <>
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  criticalUnitsCount > 0 ? "bg-amber-500" : "bg-emerald-500"
                )}
              />
              <span className="font-medium text-foreground tabular-nums">
                {fleetUtilizationRate}%
              </span>
              <span>Nominal Utilization</span>
            </>
          }
        />

        <KpiCard
          label="Fleet Health"
          value={dynamicFleetHealth.toFixed(1)}
          suffix="/ 100"
          icon={<HeartPulse />}
          footer={
            <span
              className={cn(
                "font-medium",
                dynamicFleetHealth >= 85
                  ? "text-emerald-600 dark:text-emerald-400"
                  : dynamicFleetHealth >= 70
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-rose-600 dark:text-rose-400"
              )}
            >
              {dynamicFleetHealth >= 85
                ? "Nominal baseline (85.0+ index)"
                : dynamicFleetHealth >= 70
                  ? "Elevated stress (Sub-baseline)"
                  : "Critical fleet stress (Action required)"}
            </span>
          }
        />

        <KpiCard
          label="Active Anomalies"
          value={totalActiveAnomalies}
          icon={<AlertTriangle />}
          onClick={() =>
            setFilterMode((prev) => (prev === "pending" ? "all" : "pending"))
          }
          title="Click to filter queue by machines needing action"
          footer={
            totalActiveAnomalies === 0 ? (
              <StatusBadge tone="nominal" className="text-[11px]">
                All Systems Nominal
              </StatusBadge>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge
                  tone={criticalUnitsCount > 0 ? "critical" : "neutral"}
                  className="text-[11px]"
                >
                  {criticalUnitsCount} Critical
                </StatusBadge>
                <StatusBadge
                  tone={elevatedUnitsCount > 0 ? "warning" : "neutral"}
                  className="text-[11px]"
                >
                  {elevatedUnitsCount} Elevated
                </StatusBadge>
              </div>
            )
          }
        />

        {/* 3. Priority Maintenance Queue Table */}
        <DashboardCard className="col-span-full gap-0">
          <CardHeader className="flex flex-col gap-3 border-b md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base">
                Priority Maintenance Queue
              </CardTitle>
              <CardDescription className="text-xs">
                Ranked dynamically by Live CMSI Score &bull; Linked with CMMS
                Work Orders
              </CardDescription>
            </div>

            <SegmentedTabs
              value={filterMode}
              onChange={setFilterMode}
              items={[
                { value: "all", label: "All Fleet", count: scopedRaw.length },
                {
                  value: "pending",
                  label: "Needs Action",
                  count: scopedRaw.filter(
                    (u) => !dispatchedUnits[u.id] && u.cmsi >= 70
                  ).length,
                },
                {
                  value: "staged",
                  label: "Awaiting CMMS",
                  count: stagedCount,
                },
                {
                  value: "dispatched",
                  label: "Dispatched",
                  count: enRouteCount,
                },
              ]}
            />
          </CardHeader>

          <CardContent className="px-0">
            <Table className="text-xs">
              <TableCaption className="sr-only">
                Priority maintenance queue ranked by live CMSI score.
              </TableCaption>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-16 ps-6 text-[11px] text-muted-foreground">
                    Rank
                  </TableHead>
                  <TableHead className="min-w-[200px] text-[11px] text-muted-foreground">
                    Machine
                  </TableHead>
                  <TableHead className="min-w-[165px] text-[11px] text-muted-foreground">
                    Pit Sector
                  </TableHead>
                  <TableHead className="min-w-[130px] text-[11px] text-muted-foreground">
                    CMSI Score
                  </TableHead>
                  <TableHead className="min-w-[260px] text-[11px] text-muted-foreground">
                    Primary Anomaly
                  </TableHead>
                  <TableHead className="min-w-[180px] pe-6 text-right text-[11px] text-muted-foreground">
                    Status / Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {queueData.map((row) => (
                  <TableRow key={row.id} className="h-14">
                    {/* Rank */}
                    <TableCell className="ps-6 font-mono font-medium tabular-nums text-muted-foreground">
                      {row.rank}
                    </TableCell>

                    {/* Machine */}
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium text-foreground">
                          {row.id}
                        </span>
                        <Badge
                          variant="secondary"
                          className="h-4.5 rounded-sm px-1.5 font-mono text-[10px] font-normal text-muted-foreground"
                          title="Cumulative SMU Operating Hours"
                        >
                          {row.hours}h
                        </Badge>
                      </div>
                      <div className="max-w-[260px] truncate text-[11px] text-muted-foreground">
                        {row.model} &bull; {row.operator}
                      </div>
                    </TableCell>

                    {/* Pit Sector */}
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="rounded-md font-normal text-foreground"
                      >
                        {row.pitLabel}
                      </Badge>
                    </TableCell>

                    {/* CMSI */}
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "w-10 font-mono text-sm font-semibold tabular-nums",
                            row.cmsi >= 90
                              ? "text-rose-600 dark:text-rose-400"
                              : row.cmsi >= 70
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-emerald-600 dark:text-emerald-400"
                          )}
                        >
                          {row.cmsi.toFixed(1)}
                        </span>
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              row.cmsi >= 90
                                ? "bg-rose-500"
                                : row.cmsi >= 70
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                            )}
                            style={{ width: `${Math.min(100, row.cmsi)}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>

                    {/* Anomaly */}
                    <TableCell className="whitespace-normal">
                      <div className="font-medium text-foreground">
                        {row.primaryAnomaly}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                        {row.dispatchInfo
                          ? row.dispatchInfo.approved
                            ? `En Route: ${row.dispatchInfo.id} assigned to ${row.dispatchInfo.rig}`
                            : `Staged: ${row.dispatchInfo.id} awaiting workshop approval`
                          : row.anomalyDetail}
                      </div>
                    </TableCell>

                    {/* Status / Action */}
                    <TableCell className="pe-6 text-right">
                      {row.dispatchInfo ? (
                        row.dispatchInfo.approved ? (
                          <StatusBadge
                            asChild
                            tone="nominal"
                            dot
                            pulse
                            className="h-7 cursor-pointer px-2.5 text-xs"
                          >
                            <Link
                              href="/analytics"
                              title={`Work Order ${row.dispatchInfo.id} Approved · Field Rig En Route`}
                            >
                              <span>Dispatched</span>
                              <ArrowUpRight className="size-3.5" />
                            </Link>
                          </StatusBadge>
                        ) : (
                          <StatusBadge
                            asChild
                            tone="warning"
                            className="h-7 cursor-pointer px-2.5 text-xs"
                          >
                            <Link
                              href="/analytics"
                              title={`Work Order ${row.dispatchInfo.id} Queued · Click to Approve in CMMS Hub`}
                            >
                              <Clock className="size-3" />
                              <span>Awaiting CMMS</span>
                              <ArrowUpRight className="size-3.5" />
                            </Link>
                          </StatusBadge>
                        )
                      ) : row.cmsi >= 70 ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <Button asChild size="sm" variant="default">
                            <Link href={`/diagnostics?unit=${row.id}`}>
                              <Activity className="size-3.5" />
                              Investigate
                            </Link>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setTargetUnit(row.id);
                              setCopilotOpen(true);
                            }}
                            className="cursor-pointer"
                          >
                            <Sparkles className="size-3.5" />
                            Copilot
                          </Button>
                        </div>
                      ) : (
                        <StatusBadge tone="nominal" className="h-6 px-2 text-[11px]">
                          <CheckCircle2 className="size-3" />
                          Nominal Cycle
                        </StatusBadge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </DashboardCard>
      </HairlineGrid>

      {/* Toast Alert Banner */}
      {toastMessage && (
        <AppToast
          title="Work Order Published"
          message={toastMessage}
          actionHref="/analytics"
          actionLabel="Open Inbox →"
          onClose={() => setToastMessage(null)}
        />
      )}

      {/* Copilot Modal */}
      <CopilotAgentModal
        isOpen={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        unitId={targetUnit}
        onApprove={(action, payload) => {
          if (action === "AUTO_DISPATCHED") {
            setToastMessage(
              `Work Order for ${targetUnit} submitted to CMMS Hub! Awaiting workshop dispatch.`
            );
            fetchDispatchedWorkOrders();
            setTimeout(() => setToastMessage(null), 6000);
          } else if (action === "EDIT_MANUAL") {
            setCopilotPrefill(payload);
            setModalOpen(true);
          }
        }}
      />

      {/* Work Order Modal */}
      <WorkOrderModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setCopilotPrefill(null);
          fetchDispatchedWorkOrders();
        }}
        unitId={targetUnit}
        initialValues={copilotPrefill || undefined}
      />
    </div>
  );
}
