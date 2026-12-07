"use client";

import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ClipboardList,
  Clock,
  Database,
  History,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  Wrench,
  X,
  XCircle,
} from "lucide-react";

import { DashboardCard } from "@/components/dashboard-card";
import { HairlineGrid } from "@/components/shared/hairline-grid";
import { KpiCard } from "@/components/shared/kpi-card";
import { PageHeaderCard } from "@/components/shared/page-header-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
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

interface WorkOrderItem {
  id: string;
  unit: string;
  model: string;
  time: string;
  dtc: string;
  diagnosis: string;
  part: string;
  partNumber: string;
  inventory: string;
  inventoryStatus: "ok" | "shortage";
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  approved: boolean;
  assignedRig: string;
  category: string;
  technicianNotes?: string;
  source: string;
}

interface InventoryItem {
  sapCode: string;
  name: string;
  fitment: string;
  location: string;
  onHand: number;
  minRequired: number;
  unitCost: string;
  status: string;
  statusColor: string;
}

type TabType = "needs_action" | "in_progress" | "history" | "inventory";

export default function CMMSDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("needs_action");
  const [inventorySearch, setInventorySearch] = useState("");
  const [workOrders, setWorkOrders] = useState<WorkOrderItem[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  void loading;
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [dbSource, setDbSource] = useState<string>("In-Memory Local Mode");

  const fetchWorkOrders = async () => {
    try {
      const res = await fetch("/api/work-orders");
      if (res.ok) {
        const data = await res.json();
        setWorkOrders(data.workOrders || []);
        if (data.source) setDbSource(data.source);
      }
    } catch (e) {
      console.error("Failed to fetch work orders", e);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await fetch("/api/inventory");
      if (res.ok) {
        const data = await res.json();
        setInventoryItems(data.items || []);
      }
    } catch (e) {
      console.error("Failed to fetch inventory", e);
    }
  };

  useEffect(() => {
    Promise.all([fetchWorkOrders(), fetchInventory()]).finally(() =>
      setLoading(false)
    );
  }, []);

  const handleApprove = async (item: WorkOrderItem) => {
    try {
      // 1. Mark work order approved
      const resWO = await fetch("/api/work-orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, approved: true }),
      });

      // 2. Deduct spare part stock in SAP inventory API
      if (item.partNumber && item.inventoryStatus === "ok") {
        await fetch("/api/inventory", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "deduct",
            sapCode: item.partNumber,
            qty: 1,
          }),
        });
      }

      if (resWO.ok) {
        setActionNotice(
          `Work Order ${item.id} approved! 1x ${item.part} reserved from warehouse & ${item.assignedRig} dispatched.`
        );
        setTimeout(() => setActionNotice(null), 5000);
        fetchWorkOrders();
        fetchInventory();
      }
    } catch (e) {
      console.error("Error approving WO", e);
    }
  };

  const handleCompleteService = async (item: WorkOrderItem) => {
    try {
      // 1. Mark Work Order as COMPLETED
      const resWO = await fetch("/api/work-orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, technicianNotes: "COMPLETED" }),
      });

      // 2. If it is EX-04, reset telemetry stream back to healthy
      if (item.unit === "EX-04") {
        await fetch("/api/telemetry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            unit_id: "EX-04",
            cmsi: 38.0,
            status: "NORMAL",
            hydraulic_pressure: 24.2,
            manifold_temp: 68.0,
            cavitation_freq: 12,
            primary_anomaly: "Nominal Operating Envelope",
            anomaly_detail:
              "Service completed • Spool seal replaced by Mobile Rig 3",
          }),
        });
      }

      // 3. Persist completed unit in localStorage
      try {
        const stored =
          localStorage.getItem("terracortex_completed_units") || "[]";
        const parsed = JSON.parse(stored);
        if (!parsed.includes(item.unit)) {
          parsed.push(item.unit);
          localStorage.setItem(
            "terracortex_completed_units",
            JSON.stringify(parsed)
          );
        }
      } catch (e) {
        console.error(e);
      }

      if (resWO.ok) {
        setActionNotice(
          `Service completed for ${item.unit}! Sensors calibrated and excavator returned to active fleet.`
        );
        setTimeout(() => setActionNotice(null), 5000);
        fetchWorkOrders();
      }
    } catch (e) {
      console.error("Error completing service", e);
    }
  };

  const handleRestock = async (sapCode: string) => {
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restock", sapCode, qty: 5 }),
      });
      if (res.ok) {
        setActionNotice(
          `Restocked +5 units for ${sapCode}. Stock updated in SAP MM.`
        );
        setTimeout(() => setActionNotice(null), 3500);
        fetchInventory();
      }
    } catch (e) {
      console.error("Error restocking", e);
    }
  };

  const handleSimulateStockout = async (sapCode: string) => {
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deduct", sapCode, qty: 999 }),
      });
      if (res.ok) {
        setActionNotice(
          `Simulated Stockout for ${sapCode}! Stock set to 0 for Agent testing.`
        );
        setTimeout(() => setActionNotice(null), 4000);
        fetchInventory();
      }
    } catch (e) {
      console.error("Error setting stockout", e);
    }
  };

  const filteredInventory = inventoryItems.filter(
    (item) =>
      item.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
      item.sapCode.toLowerCase().includes(inventorySearch.toLowerCase()) ||
      item.fitment.toLowerCase().includes(inventorySearch.toLowerCase())
  );

  // Categorize work orders
  const needsActionOrders = workOrders.filter(
    (i) => !i.approved && i.technicianNotes !== "COMPLETED"
  );
  const inProgressOrders = workOrders.filter(
    (i) => i.approved && i.technicianNotes !== "COMPLETED"
  );
  const historyOrders = workOrders.filter(
    (i) => i.technicianNotes === "COMPLETED"
  );

  const inStockPercentage =
    inventoryItems.length > 0
      ? Math.round(
          (inventoryItems.filter((i) => i.onHand > 0).length /
            inventoryItems.length) *
            100
        )
      : 96;

  const tabs: {
    id: TabType;
    label: string;
    icon: React.ReactNode;
    count: string | number;
    pulse?: boolean;
  }[] = [
    {
      id: "needs_action",
      label: "Action Required",
      icon: <Clock className="size-3.5" />,
      count: needsActionOrders.length,
    },
    {
      id: "in_progress",
      label: "Active WIP (In-Progress)",
      icon: <Truck className="size-3.5" />,
      count: inProgressOrders.length,
      pulse: inProgressOrders.length > 0,
    },
    {
      id: "history",
      label: "Completed History",
      icon: <CheckCircle2 className="size-3.5" />,
      count: historyOrders.length,
    },
    {
      id: "inventory",
      label: "SAP MM Parts Catalog",
      icon: <Box className="size-3.5" />,
      count: `${inventoryItems.length} Parts`,
    },
  ];

  return (
    <div className="pb-8">
      <HairlineGrid className="sm:grid-cols-2 lg:grid-cols-4">
        {/* Header */}
        <PageHeaderCard
          eyebrow="Computerized Maintenance Management System"
          title={
            <span className="inline-flex items-center gap-2">
              <ClipboardList className="size-4 text-muted-foreground" />
              Maintenance CMMS &amp; Warehouse Parts Hub
            </span>
          }
          description="Planner dispatch desk, live SAP ERP Materials Management API integration, and field mobile workshop coordination."
          actions={
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  fetchWorkOrders();
                  fetchInventory();
                }}
                title="Trigger manual API synchronization with SAP ERP & Database"
                className="cursor-pointer"
              >
                <RefreshCw className="size-3.5" />
                Sync SAP
              </Button>

              <StatusBadge
                tone="nominal"
                dot
                pulse
                className="h-7 px-2.5 text-xs"
                title="Real-time SAP ERP Materials Management subsystem status"
              >
                SAP MM v4.2: Connected
              </StatusBadge>

              <Badge
                variant="secondary"
                className="h-7 gap-1.5 rounded-md px-2.5 text-xs font-medium"
                title="Database persistence layer connected to Supabase PostgreSQL"
              >
                <Database className="size-3 text-emerald-500" />
                <span>
                  {dbSource.includes("Supabase")
                    ? "Live Cloud DB"
                    : "In-Memory Mode"}
                </span>
              </Badge>
            </>
          }
        />

        {/* Action Notification Banner */}
        {actionNotice && (
          <DashboardCard className="col-span-full py-3">
            <CardContent className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-foreground">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                <span className="font-medium">{actionNotice}</span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setActionNotice(null)}
                aria-label="Dismiss notification"
              >
                <X />
              </Button>
            </CardContent>
          </DashboardCard>
        )}

        {/* 4 KPI Cards */}
        <KpiCard
          label="Action Required"
          value={needsActionOrders.length}
          icon={<Clock />}
          footer="Awaiting planner review & part allocation"
        />

        <KpiCard
          label="Active WIP (In-Progress)"
          value={inProgressOrders.length}
          icon={<Truck />}
          footer="Mobile Rig En Route / On-Site Repair"
        />

        <KpiCard
          label="Completed History"
          value={historyOrders.length}
          icon={<CheckCircle2 />}
          footer="Signed off & unit cleared for production"
        />

        <KpiCard
          label="SAP Spare Parts Ready"
          value={`${inStockPercentage}%`}
          icon={<Box />}
          footer={`${inventoryItems.filter((i) => i.onHand > 0).length} of ${inventoryItems.length} SKUs in stock ready`}
        />

        {/* Main Tabbed Content Area */}
        <DashboardCard className="col-span-full gap-0 p-0">
          {/* Underline Tab Bar */}
          <div
            role="tablist"
            className="flex flex-wrap items-center gap-1 border-b bg-muted/20 px-4"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative -mb-px inline-flex cursor-pointer items-center gap-2 border-b-2 px-3 py-3 text-xs font-medium transition-colors",
                    isActive
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <Badge
                    variant={isActive ? "default" : "secondary"}
                    className="h-4.5 gap-1 rounded-sm px-1.5 font-mono text-[10px] tabular-nums"
                  >
                    {tab.pulse && (
                      <span className="size-1.5 animate-ping rounded-full bg-current" />
                    )}
                    {tab.count}
                  </Badge>
                </button>
              );
            })}
          </div>

          {/* TAB 1: ACTION REQUIRED */}
          {activeTab === "needs_action" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-6 py-2.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="size-3.5 text-amber-500" />
                  <span>
                    Inbound fault queue from IoT sensors &amp; AI Copilot.
                    Planner must verify SAP parts stock and authorize field
                    service dispatch.
                  </span>
                </div>
                <span className="font-mono font-medium text-foreground">
                  {needsActionOrders.length} Pending Review
                </span>
              </div>

              <div className="divide-y divide-border">
                {needsActionOrders.length === 0 ? (
                  <Empty className="py-14">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <CheckCircle2 className="text-emerald-500" />
                      </EmptyMedia>
                      <EmptyTitle className="font-heading">
                        All Work Orders Processed
                      </EmptyTitle>
                      <EmptyDescription className="text-xs">
                        No pending maintenance tickets in the queue. All alerts
                        have been authorized or completed.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  needsActionOrders.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-5 p-6 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center"
                    >
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="rounded-sm font-mono text-[10px]"
                          >
                            {item.id}
                          </Badge>
                          <span className="text-xs font-medium text-foreground">
                            <span className="font-mono">{item.unit}</span>{" "}
                            &bull; {item.model}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="size-3" /> {item.time}
                          </span>
                          <Badge variant="secondary" className="text-[10px]">
                            {item.source === "AI_COPILOT"
                              ? "AI Copilot Directive"
                              : "Supervisor Manual"}
                          </Badge>
                          <StatusBadge
                            tone={
                              item.priority === "CRITICAL"
                                ? "critical"
                                : "warning"
                            }
                            className="font-mono text-[10px]"
                          >
                            {item.priority} Priority
                          </StatusBadge>
                        </div>

                        <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
                          <div className="border bg-muted/30 p-3.5">
                            <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                              Diagnostic Trigger / DTC
                            </div>
                            <div className="flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400">
                              <AlertTriangle className="size-3.5 shrink-0" />
                              <span>{item.dtc}</span>
                            </div>
                          </div>

                          <div className="border bg-muted/30 p-3.5">
                            <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                              Engineering Directive
                            </div>
                            <div className="leading-relaxed text-foreground/90">
                              {item.diagnosis}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <Truck className="size-3.5" />
                          <span>
                            Proposed Field Rig:{" "}
                            <strong className="font-medium text-foreground">
                              {item.assignedRig}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex w-full flex-col justify-between space-y-3 border bg-muted/20 p-4 text-xs lg:w-72">
                        <div>
                          <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                            Required Spare Part (SAP ERP)
                          </div>
                          <div className="font-medium text-foreground">
                            {item.part}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                            {item.partNumber}
                          </div>

                          <div
                            className={cn(
                              "mt-2 flex items-center gap-1 text-[11px] font-medium",
                              item.inventoryStatus === "ok"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            )}
                          >
                            {item.inventoryStatus === "ok" ? (
                              <CheckCircle2 className="size-3.5 shrink-0" />
                            ) : (
                              <XCircle className="size-3.5 shrink-0" />
                            )}
                            <span>{item.inventory}</span>
                          </div>
                        </div>

                        <div>
                          {item.inventoryStatus === "ok" ? (
                            <div className="space-y-1.5">
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleApprove(item)}
                                className="w-full cursor-pointer"
                              >
                                <Wrench className="size-3.5" />
                                Approve &amp; Dispatch Rig
                              </Button>
                              <div className="text-center text-[10px] text-muted-foreground">
                                Deducts 1x SAP inventory &amp; dispatches crew
                              </div>
                            </div>
                          ) : (
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() =>
                                alert(
                                  `Purchase Order expedited to supplier for ${item.partNumber}`
                                )
                              }
                              className="w-full cursor-pointer"
                            >
                              Expedite Emergency PO
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ACTIVE WIP */}
          {activeTab === "in_progress" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-6 py-2.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Truck className="size-3.5 text-foreground" />
                  <span>
                    Active Work in Progress: Field Mobile Service Rig dispatched
                    with SAP components and currently performing maintenance at
                    pit.
                  </span>
                </div>
                <span className="font-mono font-medium text-foreground">
                  {inProgressOrders.length} Active Crews Deployed
                </span>
              </div>

              <div className="divide-y divide-border">
                {inProgressOrders.length === 0 ? (
                  <Empty className="py-14">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Truck />
                      </EmptyMedia>
                      <EmptyTitle className="font-heading">
                        No Active Field Services
                      </EmptyTitle>
                      <EmptyDescription className="text-xs">
                        Currently no mobile service crews deployed in the pit.
                        All mining excavators operating within nominal envelope.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  inProgressOrders.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-5 p-6 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center"
                    >
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="rounded-sm font-mono text-[10px]"
                          >
                            {item.id}
                          </Badge>
                          <span className="text-xs font-medium text-foreground">
                            <span className="font-mono">{item.unit}</span>{" "}
                            &bull; {item.model}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="size-3" /> {item.time}
                          </span>
                          <StatusBadge
                            tone="info"
                            dot
                            pulse
                            className="font-mono text-[10px]"
                          >
                            FIELD RIG EN ROUTE
                          </StatusBadge>
                        </div>

                        <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
                          <div className="border bg-muted/30 p-3.5">
                            <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                              Diagnostic Trigger / DTC
                            </div>
                            <div className="flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400">
                              <AlertTriangle className="size-3.5 shrink-0" />
                              <span>{item.dtc}</span>
                            </div>
                          </div>

                          <div className="border bg-muted/30 p-3.5">
                            <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                              Engineering Directive
                            </div>
                            <div className="leading-relaxed text-foreground/90">
                              {item.diagnosis}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <Truck className="size-3.5" />
                          <span>
                            Assigned Crew:{" "}
                            <strong className="font-medium text-foreground">
                              {item.assignedRig}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex w-full flex-col justify-between space-y-3 border bg-muted/20 p-4 text-xs lg:w-72">
                        <div>
                          <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                            Allocated Spare Part (SAP ERP)
                          </div>
                          <div className="font-medium text-foreground">
                            {item.part}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                            {item.partNumber}
                          </div>
                          <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-3.5 shrink-0" />
                            <span>Reserved from Warehouse Staging</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex flex-col items-center justify-center gap-0.5 border bg-background px-3 py-2 text-xs">
                            <div className="flex items-center gap-1.5 font-medium text-foreground">
                              <span className="relative flex size-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                              </span>
                              <span>Rig Dispatched &bull; En Route</span>
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                              Technician en route to pit
                            </span>
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleCompleteService(item)}
                            title="Simulate service completion: installs part, resets sensors, and clears machine for production"
                            className="w-full cursor-pointer"
                          >
                            <CheckCircle2 className="size-3.5" />
                            <span>Complete Service &amp; Return to Fleet</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: COMPLETED HISTORY */}
          {activeTab === "history" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-6 py-2.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                  <span>
                    Completed Maintenance Archive: Service orders verified and
                    signed off by mobile workshop. Units returned to active
                    production cycle.
                  </span>
                </div>
                <span className="font-mono font-medium text-foreground">
                  {historyOrders.length} Completed Orders
                </span>
              </div>

              <div className="divide-y divide-border">
                {historyOrders.length === 0 ? (
                  <Empty className="py-14">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <History />
                      </EmptyMedia>
                      <EmptyTitle className="font-heading">
                        No Completed Records Yet
                      </EmptyTitle>
                      <EmptyDescription className="text-xs">
                        No work orders closed during this shift yet. Click
                        Complete Service in the Active WIP tab once physical
                        repair is verified.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  historyOrders.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-5 p-6 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center"
                    >
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="rounded-sm font-mono text-[10px]"
                          >
                            {item.id}
                          </Badge>
                          <span className="text-xs font-medium text-foreground">
                            <span className="font-mono">{item.unit}</span>{" "}
                            &bull; {item.model}
                          </span>
                          <StatusBadge
                            tone="nominal"
                            className="font-mono text-[10px]"
                          >
                            <CheckCircle2 className="size-3" />
                            SERVICE COMPLETED &bull; RETURNED TO FLEET
                          </StatusBadge>
                        </div>

                        <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
                          <div className="border bg-muted/30 p-3.5">
                            <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                              Resolved DTC Fault
                            </div>
                            <div className="flex items-center gap-1.5 font-medium text-foreground">
                              <ShieldCheck className="size-3.5 shrink-0 text-emerald-500" />
                              <span>{item.dtc} (Cleared)</span>
                            </div>
                          </div>

                          <div className="border bg-muted/30 p-3.5">
                            <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                              Executed Directive
                            </div>
                            <div className="leading-relaxed text-foreground/90">
                              {item.diagnosis}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <CheckCircle2 className="size-3.5 text-emerald-500" />
                          <span>
                            Completed by:{" "}
                            <strong className="font-medium text-foreground">
                              {item.assignedRig}
                            </strong>{" "}
                            &bull; Telemetry status restored to Nominal Envelope
                          </span>
                        </div>
                      </div>

                      <div className="flex w-full flex-col justify-between space-y-3 border border-emerald-500/20 bg-emerald-500/5 p-4 text-xs lg:w-72">
                        <div>
                          <div className="mb-1 font-mono text-[10px] text-muted-foreground uppercase">
                            Replaced Part (SAP MM)
                          </div>
                          <div className="font-medium text-foreground">
                            {item.part}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                            {item.partNumber}
                          </div>
                          <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-3.5 shrink-0" />
                            <span>Part Fitted &amp; Calibrated</span>
                          </div>
                        </div>

                        <div className="flex flex-col items-center justify-center gap-0.5 border bg-background px-3 py-2 text-xs">
                          <div className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-3.5" />
                            <span>Signed Off by Workshop</span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            Active in production cycle
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: SAP MM PARTS CATALOG */}
          {activeTab === "inventory" && (
            <div>
              <div className="flex flex-col gap-3 border-b px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-heading text-sm font-medium text-foreground">
                    SAP Materials Management (MM) Live Catalog
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Live API inventory endpoint queried by AI Maintenance Agent
                    and Dispatch Planner.
                  </p>
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="text"
                    id="sap-inventory-search"
                    aria-label="Search SAP part code or description"
                    placeholder="Search SAP part code or description..."
                    value={inventorySearch}
                    onChange={(e) => setInventorySearch(e.target.value)}
                    className="h-8 w-72 pl-8 text-xs"
                  />
                </div>
              </div>

              <Table className="text-xs">
                <TableCaption className="sr-only">
                  SAP Materials Management live spare parts inventory catalog.
                </TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="ps-5 text-[11px] text-muted-foreground">
                      SAP Part Code
                    </TableHead>
                    <TableHead className="min-w-[200px] text-[11px] text-muted-foreground">
                      Description &amp; Fitment
                    </TableHead>
                    <TableHead className="text-[11px] text-muted-foreground">
                      Location
                    </TableHead>
                    <TableHead className="text-[11px] text-muted-foreground">
                      Stock
                    </TableHead>
                    <TableHead className="text-[11px] text-muted-foreground">
                      Unit Cost
                    </TableHead>
                    <TableHead className="text-[11px] text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="pe-5 text-right text-[11px] text-muted-foreground">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInventory.map((item) => {
                    const stockTone =
                      item.onHand === 0
                        ? "critical"
                        : item.onHand < item.minRequired
                          ? "warning"
                          : "nominal";

                    return (
                      <TableRow key={item.sapCode} className="h-12">
                        <TableCell className="ps-5 font-mono text-[11px] font-medium text-foreground">
                          {item.sapCode}
                        </TableCell>
                        <TableCell className="max-w-[230px] whitespace-normal">
                          <div className="font-medium text-foreground">
                            {item.name}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                            <span>{item.fitment}</span>
                            {(item as any).substituteSapCode && (
                              <Badge
                                variant="secondary"
                                className="h-4 rounded-sm px-1 font-mono text-[9px]"
                              >
                                Equiv: {(item as any).substituteSapCode}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[165px] whitespace-normal text-muted-foreground">
                          {item.location}
                        </TableCell>
                        <TableCell className="font-mono tabular-nums">
                          <span className="font-semibold text-foreground">
                            {item.onHand}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {" "}
                            (Min {item.minRequired})
                          </span>
                        </TableCell>
                        <TableCell className="font-mono font-medium text-foreground tabular-nums">
                          {item.unitCost}
                        </TableCell>
                        <TableCell className="max-w-[165px] whitespace-normal">
                          <StatusBadge
                            tone={stockTone}
                            className="h-auto py-0.5 text-[10px] leading-tight whitespace-normal"
                          >
                            {item.status}
                          </StatusBadge>
                        </TableCell>
                        <TableCell className="pe-5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {item.onHand > 0 ? (
                              <Button
                                type="button"
                                variant="destructive"
                                size="xs"
                                onClick={() =>
                                  handleSimulateStockout(item.sapCode)
                                }
                                title="Set stock to 0 to test Agent stockout behavior"
                                className="cursor-pointer"
                              >
                                Deduct to 0
                              </Button>
                            ) : (
                              <StatusBadge
                                tone="critical"
                                className="h-6 px-2 text-[10px]"
                              >
                                Stockout
                              </StatusBadge>
                            )}
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              onClick={() => handleRestock(item.sapCode)}
                              className="cursor-pointer"
                            >
                              Restock +5
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </DashboardCard>
      </HairlineGrid>
    </div>
  );
}
