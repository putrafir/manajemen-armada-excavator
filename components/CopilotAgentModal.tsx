"use client";

import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import {
  Activity,
  AlertTriangle,
  Bot,
  Box,
  Check,
  CheckCircle2,
  Clock,
  FileEdit,
  Send,
  ShieldAlert,
  Sparkles,
  Truck,
  User,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CopilotAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApprove?: (action: string, payload?: any) => void;
  unitId: string;
}

interface UnitDiagnosticProfile {
  unit: string;
  model: string;
  dtc: string;
  component: string;
  freq: string;
  diagnosis: string;
  confidence: number;
  partName: string;
  partSapCode: string;
  partStock: string;
  inventoryLocation: string;
  assignedRig: string;
  category: string;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "WARNING" | "NOMINAL";
  noServiceNeeded?: boolean;
  estimatedDowntime: string;
  operatorAlert: string;
  source?: string;
  executionTrace?: string[];
  stockoutCritical?: boolean;
  isSubstituted?: boolean;
  emergencyPo?: any;
  substitutionNote?: string;
  shiftWindow?: string;
}

function formatMarkdownText(t: string): string {
  if (!t) return "";
  return t
    .replace(/(:\s*|\s+)(\d+\.\s+\*\*)/g, "$1\n\n$2")
    .replace(/([^0-9][.!?])\s+(\*\*[^*]+:\*\*)/g, "$1\n\n$2")
    .trim();
}

export default function CopilotAgentModal({
  isOpen,
  onClose,
  onApprove,
  unitId,
}: CopilotAgentModalProps) {
  const [analyzing, setAnalyzing] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  const [submittingAuto, setSubmittingAuto] = useState(false);
  const [autoSuccess, setAutoSuccess] = useState(false);
  const [agentData, setAgentData] = useState<UnitDiagnosticProfile | null>(null);

  // Conversational Copilot Chat state
  const [chatMessages, setChatMessages] = useState<
    Array<{ sender: "user" | "copilot"; text: string }>
  >([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Ingest live copilot state
  useEffect(() => {
    if (isOpen) {
      setAnalyzing(true);
      setAutoSuccess(false);
      setActiveStep(0);
      setChatMessages([]);
      setChatInput("");

      // Simulated step animation while copilot executes
      const s1 = setTimeout(() => setActiveStep(1), 350);
      const s2 = setTimeout(() => setActiveStep(2), 700);
      const s3 = setTimeout(() => setActiveStep(3), 1100);

      // Call Next.js API route (which proxies to backend copilot)
      fetch("/api/agent/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unit_id: unitId || "EX-04" }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.work_order) {
            const wo = data.work_order;
            const diag = data.diagnosis || {};
            const parts = data.spare_parts || [];
            const part = parts[0] || {};

            const isNoService = Boolean(
              wo.no_service_needed ||
                diag.no_service_needed ||
                wo.priority === "NOMINAL" ||
                (wo.assigned_rig &&
                  wo.assigned_rig.toLowerCase().includes("no rig")) ||
                (wo.assigned_rig &&
                  wo.assigned_rig.toLowerCase().includes("no mobile rig")) ||
                (wo.estimated_downtime &&
                  wo.estimated_downtime.includes("0.0 Hours"))
            );

            setAgentData({
              unit: wo.unit || unitId,
              model: wo.model || "Mining Hydraulic Excavator",
              dtc: wo.dtc || diag.dtc || "SPN 520204 / FMI 14",
              component: diag.component || "Main Hydraulic Circuit",
              freq: diag.freq || "142 Hz Resonant Peak",
              diagnosis:
                wo.diagnosis ||
                diag.diagnosis ||
                "Active hydraulic line anomaly detected.",
              confidence: wo.confidence || diag.confidence || 96,
              partName: wo.part_name || part.name || "OEM Seal Kit",
              partSapCode:
                wo.part_sap_code || part.sap_code || "SAP-PARK-902-KIT",
              partStock:
                wo.part_stock || `${part.on_hand || 2} Kits Available`,
              inventoryLocation:
                wo.inventory_location || part.location || "Warehouse Bay 03",
              assignedRig:
                wo.assigned_rig || "Mobile Rig Alpha (Heavy Hydraulics)",
              category: "Hydraulic System",
              priority: (wo.priority || "CRITICAL") as any,
              noServiceNeeded: isNoService,
              estimatedDowntime: wo.estimated_downtime || "2.5 Hours",
              operatorAlert: wo.operator_alert || "Derate hydraulic cycle.",
              source: data.source,
              executionTrace: data.execution_trace,
              stockoutCritical: Boolean(
                wo.stockout_critical ||
                  (wo.part_stock && wo.part_stock.includes("OUT OF STOCK"))
              ),
              isSubstituted: Boolean(wo.is_substituted),
              emergencyPo: wo.emergency_po || null,
              substitutionNote: wo.substitution_note || "",
              shiftWindow:
                wo.shift_window || diag.shift_window || wo.shiftWindow || "",
            });
          }
        })
        .catch((err) => {
          console.error("Copilot agent error:", err);
        })
        .finally(() => {
          setTimeout(() => {
            setActiveStep(4);
            setAnalyzing(false);
          }, 1400);
        });

      return () => {
        clearTimeout(s1);
        clearTimeout(s2);
        clearTimeout(s3);
      };
    }
  }, [isOpen, unitId]);

  const currentDiag = agentData || {
    unit: unitId || "EX-04",
    model: "XCMG XE4000 Mining Shovel",
    dtc: "SPN 520204 / FMI 14 (Cavitation Collapse)",
    component: "Hydraulic Spool Valve (Main Control Block)",
    freq: "142 Hz Peak Acoustic Resonance",
    diagnosis:
      "Acoustic telemetry indicates 142 Hz cavitation resonance and relief spool leakage under 34.8 MPa stall load against Hard Basalt.",
    confidence: 98,
    partName: "Parker Spool Seal Kit #PS-902",
    partSapCode: "SAP-PARK-902-KIT",
    partStock: "3 Units on Shelf (In Stock - Ready)",
    inventoryLocation: "Warehouse Bay 03 (Bin B-04)",
    assignedRig: "Mobile Rig Alpha (Heavy Hydraulics)",
    category: "Hydraulic System",
    priority: "CRITICAL" as const,
    estimatedDowntime: "2.5 Hours Field Service",
    operatorAlert:
      "DERATE DIGGING ENVELOPE: Limit breakout force by 30% against Hard Basalt.",
    source: "python_langgraph",
  };

  // Chat Q&A Submit handler
  const handleSendChat = async (presetQuery?: string) => {
    const q = presetQuery || chatInput.trim();
    if (!q || chatLoading) return;

    const newMsgs = [...chatMessages, { sender: "user" as const, text: q }];
    setChatMessages(newMsgs);
    if (!presetQuery) setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unit_id: currentDiag.unit,
          query: q,
          context: {
            unit_id: currentDiag.unit,
            model: currentDiag.model,
            diagnosis: currentDiag.diagnosis,
            component: currentDiag.component,
            dtc: currentDiag.dtc,
            no_service_needed: currentDiag.noServiceNeeded,
            shift_window: currentDiag.shiftWindow,
            estimated_downtime: currentDiag.estimatedDowntime,
            assigned_rig: currentDiag.assignedRig,
            operator_alert: currentDiag.operatorAlert,
            part_name: currentDiag.partName,
            part_sap_code: currentDiag.partSapCode,
            part_stock: currentDiag.partStock,
            inventory_location: currentDiag.inventoryLocation,
            stockout_critical: currentDiag.stockoutCritical,
            is_substituted: currentDiag.isSubstituted,
            emergency_po: currentDiag.emergencyPo,
            confidence: currentDiag.confidence,
            cmsi: currentDiag.noServiceNeeded
              ? 72
              : currentDiag.confidence || 94,
            rul_hours: currentDiag.noServiceNeeded
              ? currentDiag.unit === "EX-01"
                ? 4500
                : 1200
              : 28,
          },
        }),
      });
      const data = await res.json();
      if (data.reply) {
        setChatMessages([...newMsgs, { sender: "copilot", text: data.reply }]);
      }
    } catch {
      setChatMessages([
        ...newMsgs,
        {
          sender: "copilot",
          text: currentDiag.noServiceNeeded
            ? `Operational Status (${currentDiag.unit}): Machine is healthy and authorized to continue mining on pit face (RUL > 1,200 operating hours). Zero mechanical defect.`
            : `Risk Assessment: Continued high-load operation on ${currentDiag.unit} poses cavitation rupture risk. RUL is below 28h. Standby for field crew.`,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Direct 1-Click Dispatch via API
  const handleAutoDispatch = async () => {
    setSubmittingAuto(true);
    try {
      const payload = {
        unit: currentDiag.unit,
        model: currentDiag.model,
        dtc: currentDiag.dtc,
        diagnosis: currentDiag.diagnosis,
        part: currentDiag.partName,
        partNumber: currentDiag.partSapCode,
        assignedRig: currentDiag.assignedRig,
        category: currentDiag.category,
        priority: currentDiag.priority,
        source: "LANGGRAPH_COPILOT",
      };

      const res = await fetch("/api/work-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setAutoSuccess(true);
        if (onApprove) {
          onApprove("AUTO_DISPATCHED", payload);
        }
        setTimeout(() => {
          setSubmittingAuto(false);
          onClose();
        }, 1800);
      } else {
        setSubmittingAuto(false);
      }
    } catch (err) {
      console.error("Auto dispatch error", err);
      setSubmittingAuto(false);
    }
  };

  const handleEditManually = () => {
    if (onApprove) {
      onApprove("EDIT_MANUAL", {
        unit: currentDiag.unit,
        title: `Copilot Directive: ${currentDiag.component} Repair`,
        category: currentDiag.category,
        priority: currentDiag.priority,
        partCode: currentDiag.partSapCode,
        assignedRig: currentDiag.assignedRig,
        notes: `Diagnostic Assessment: ${currentDiag.diagnosis}\n\nDTC: ${currentDiag.dtc}\nFrequency: ${currentDiag.freq}`,
      });
    }
    onClose();
  };

  const diagTone = currentDiag.noServiceNeeded
    ? "nominal"
    : currentDiag.priority === "WARNING"
      ? "warning"
      : "critical";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-0 p-0 sm:max-w-2xl">
        {/* Header Bar */}
        <DialogHeader className="shrink-0 bg-muted/30 pr-12">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground">
              <Sparkles className="size-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="text-sm font-medium">
                  TerraCortex Operations Copilot
                </DialogTitle>
                <Badge variant="secondary" className="font-mono text-[10px]">
                  Copilot Active
                </Badge>
              </div>
              <DialogDescription className="mt-0.5 text-xs">
                Autonomous Diagnostic &amp; CMMS Orchestration &bull;{" "}
                <span className="font-mono font-medium text-foreground">
                  {currentDiag.unit}
                </span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Modal Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
          {analyzing ? (
            <div className="flex flex-col items-center justify-center space-y-4 py-10 text-center">
              <div className="relative flex size-14 items-center justify-center">
                <div className="size-14 animate-spin rounded-full border-2 border-muted border-t-foreground" />
                <Sparkles className="absolute size-5 text-foreground" />
              </div>

              <div className="space-y-1">
                <h3 className="font-heading text-sm font-medium text-foreground">
                  Executing Diagnostic Pipeline...
                </h3>
                <p className="text-xs text-muted-foreground">
                  Correlating sensor telemetry, SAE J1939 DTCs, and SAP stock
                </p>
              </div>

              {/* Progress Node Stepper */}
              <div className="w-full max-w-sm space-y-2 border bg-muted/30 p-3.5 text-left">
                {[
                  "Phase 1: Telemetry & Strata Ingestion",
                  "Phase 2: Diagnostic & SAE J1939 Reasoning",
                  "Phase 3: SAP MM Inventory Verification",
                  "Phase 4: Work Order & Dispatch Synthesis",
                ].map((label, idx) => {
                  const done = activeStep >= idx + 1;
                  return (
                    <div
                      key={label}
                      className={cn(
                        "flex items-center gap-2 text-xs transition-opacity",
                        done
                          ? "font-medium text-foreground"
                          : "text-muted-foreground opacity-45"
                      )}
                    >
                      <CheckCircle2
                        className={cn(
                          "size-3.5 shrink-0",
                          done
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground"
                        )}
                      />
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : autoSuccess ? (
            <Empty className="py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  {currentDiag.stockoutCritical ? (
                    <AlertTriangle className="text-rose-500" />
                  ) : (
                    <Check className="text-emerald-500" />
                  )}
                </EmptyMedia>
                <EmptyTitle className="font-heading">
                  {currentDiag.stockoutCritical
                    ? "Emergency PO Dispatched & Rig Held!"
                    : currentDiag.noServiceNeeded
                      ? "Operational Advisory Logged to CMMS!"
                      : "Work Order Queued to CMMS!"}
                </EmptyTitle>
                <EmptyDescription className="max-w-md text-xs leading-relaxed">
                  {currentDiag.stockoutCritical ? (
                    `Emergency Expedited Purchase Order ${currentDiag.emergencyPo?.po_id || "PO-EMG"} generated and transmitted to regional supplier. Mobile rig held on base. Machine safety lockdown directive active.`
                  ) : currentDiag.noServiceNeeded ? (
                    <>
                      Hard rock excavation load advisory officially logged to{" "}
                      <strong className="text-foreground">
                        CMMS Hub Audit Trail
                      </strong>{" "}
                      as operational baseline. Unit{" "}
                      <strong className="font-mono text-foreground">
                        {currentDiag.unit}
                      </strong>{" "}
                      continues production on the pit face without field crew
                      dispatch.
                    </>
                  ) : (
                    <>
                      Work order officially published to{" "}
                      <strong className="text-foreground">
                        Maintenance CMMS Hub
                      </strong>
                      . Pending workshop planner validation to dispatch{" "}
                      <strong className="text-foreground">
                        {currentDiag.assignedRig}
                      </strong>
                      .
                    </>
                  )}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="space-y-4">
              {/* 1. Diagnostic Findings Card */}
              <div
                className={cn(
                  "space-y-2.5 border p-4",
                  diagTone === "nominal"
                    ? "border-emerald-500/25 bg-emerald-500/5"
                    : diagTone === "warning"
                      ? "border-amber-500/25 bg-amber-500/5"
                      : "border-rose-500/25 bg-rose-500/5"
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                    {currentDiag.noServiceNeeded ? (
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : currentDiag.priority === "WARNING" ? (
                      <Activity className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <ShieldAlert className="size-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                    <span className="truncate">
                      Diagnostic Assessment &bull; {currentDiag.component}
                    </span>
                  </div>
                  <StatusBadge tone={diagTone} className="font-mono text-[10px]">
                    {currentDiag.confidence}% Confidence
                  </StatusBadge>
                </div>

                <p className="text-xs leading-relaxed text-foreground/90">
                  {currentDiag.diagnosis}
                </p>

                <div className="grid grid-cols-2 gap-3 border-t border-border/60 pt-2.5 text-[11px]">
                  <div>
                    <span className="block font-mono text-[10px] text-muted-foreground uppercase">
                      SAE DTC Code
                    </span>
                    <span className="font-mono font-medium text-foreground">
                      {currentDiag.dtc}
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] text-muted-foreground uppercase">
                      Sensor Anomaly
                    </span>
                    <span className="font-medium text-foreground">
                      {currentDiag.freq}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Coordinated Action Plan */}
              <div className="grid grid-cols-1 gap-px bg-border p-px md:grid-cols-2">
                {/* SAP Part Allocation */}
                <div className="space-y-2.5 bg-background p-4">
                  <div className="flex items-center justify-between gap-2 border-b pb-2">
                    <div className="flex items-center gap-2 font-medium text-foreground">
                      <Box className="size-3.5 text-muted-foreground" />
                      <span>Verified SAP MM Spare Part</span>
                    </div>
                    {currentDiag.stockoutCritical ? (
                      <StatusBadge tone="critical" dot pulse className="text-[10px]">
                        STOCKOUT
                      </StatusBadge>
                    ) : currentDiag.isSubstituted ? (
                      <StatusBadge tone="warning" className="text-[10px]">
                        OEM Substitute
                      </StatusBadge>
                    ) : null}
                  </div>
                  <div>
                    <div className="text-xs font-medium text-foreground">
                      {currentDiag.partName}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                      Code: {currentDiag.partSapCode}
                    </div>
                  </div>
                  <div
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border px-2.5 py-2 text-[11px]",
                      currentDiag.stockoutCritical
                        ? "border-rose-500/25 bg-rose-500/5 text-rose-600 dark:text-rose-400"
                        : currentDiag.isSubstituted
                          ? "border-amber-500/25 bg-amber-500/5 text-amber-700 dark:text-amber-400"
                          : "bg-muted/40 text-foreground"
                    )}
                  >
                    <span className="text-muted-foreground">
                      {currentDiag.inventoryLocation}
                    </span>
                    <span className="font-medium">{currentDiag.partStock}</span>
                  </div>

                  {currentDiag.stockoutCritical && (
                    <div className="space-y-1 border border-rose-500/30 bg-rose-500/10 p-2.5 text-[10px] text-rose-700 dark:text-rose-300">
                      <div className="flex items-center justify-between font-medium">
                        <span>Autonomous Emergency PO:</span>
                        <span className="font-mono">
                          {currentDiag.emergencyPo?.po_id ||
                            `PO-EMG-${currentDiag.unit.replace("-", "")}`}
                        </span>
                      </div>
                      <div className="opacity-90">
                        Lead Time:{" "}
                        <strong>
                          {currentDiag.emergencyPo?.vendor_eta ||
                            "4-6 Hours Air Freight"}
                        </strong>{" "}
                        &bull; Rig Held at Workshop
                      </div>
                    </div>
                  )}

                  {currentDiag.isSubstituted && currentDiag.substitutionNote && (
                    <div className="border border-amber-500/25 bg-amber-500/5 p-2 text-[10px] leading-snug text-amber-700 dark:text-amber-300">
                      {currentDiag.substitutionNote}
                    </div>
                  )}
                </div>

                {/* Dispatch Crew & RUL */}
                <div className="space-y-2.5 bg-background p-4">
                  <div className="flex items-center gap-2 border-b pb-2 font-medium text-foreground">
                    <Truck className="size-3.5 text-muted-foreground" />
                    <span>Assigned Mobile Workshop Rig</span>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-foreground">
                      {currentDiag.assignedRig}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      Estimated Service Downtime:{" "}
                      {currentDiag.estimatedDowntime}
                    </div>
                  </div>
                  <div
                    className={cn(
                      "flex items-center gap-2 border px-2.5 py-2 text-[11px]",
                      currentDiag.noServiceNeeded
                        ? "border-emerald-500/25 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400"
                        : currentDiag.stockoutCritical
                          ? "border-rose-500/25 bg-rose-500/5 text-rose-600 dark:text-rose-400"
                          : "border-amber-500/25 bg-amber-500/5 text-amber-700 dark:text-amber-400"
                    )}
                  >
                    <Clock className="size-3.5 shrink-0" />
                    <span className="font-medium">
                      {currentDiag.noServiceNeeded
                        ? `Shift Window: ${currentDiag.shiftWindow || "Continuous Operation (No Workshop Interruption)"}`
                        : currentDiag.stockoutCritical
                          ? "Shift Window: Rig Held at Base · Machine Shutdown Required"
                          : `Shift Window: ${currentDiag.shiftWindow || "Immediate Work Stop Required"}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. In-Cab Operator Directive */}
              <div className="flex items-start gap-3 border bg-muted/30 p-3.5">
                <div className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-background text-foreground">
                  <Send className="size-3.5" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-medium text-foreground">
                    Automated In-Cab Tablet Directive
                  </div>
                  <div className="text-xs leading-relaxed text-muted-foreground">
                    {currentDiag.operatorAlert}
                  </div>
                </div>
              </div>

              {/* 4. Interactive Copilot Chat Q&A Section */}
              <div className="space-y-3 border bg-muted/20 p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-medium text-foreground">
                    <Bot className="size-4 text-muted-foreground" />
                    <span>Ask Fleet Copilot (Interactive Q&amp;A)</span>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Autonomous Intelligence Engine
                  </span>
                </div>

                {/* Quick Prompts Chips */}
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    className="cursor-pointer"
                    onClick={() =>
                      handleSendChat(
                        "What is the operational risk if EX-04 keeps digging?"
                      )
                    }
                  >
                    Assess Breakdown Risk &rarr;
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    className="cursor-pointer"
                    onClick={() =>
                      handleSendChat(
                        "Are replacement spare parts in stock at the warehouse?"
                      )
                    }
                  >
                    Check Parts Stock &rarr;
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    className="cursor-pointer"
                    onClick={() =>
                      handleSendChat("How long will the repair downtime take?")
                    }
                  >
                    Estimated Downtime &rarr;
                  </Button>
                </div>

                {/* Chat History */}
                {chatMessages.length > 0 && (
                  <div className="max-h-60 space-y-2 overflow-y-auto border bg-background p-2.5 text-xs">
                    {chatMessages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "flex items-start gap-2 rounded-md border p-2.5",
                          msg.sender === "user"
                            ? "ml-4 bg-muted/60 text-foreground"
                            : "mr-4 bg-background text-foreground"
                        )}
                      >
                        {msg.sender === "user" ? (
                          <User className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                        ) : (
                          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-foreground" />
                        )}
                        <div className="flex-1 overflow-hidden text-xs leading-relaxed">
                          {msg.sender === "user" ? (
                            <span className="font-medium text-foreground">
                              {msg.text}
                            </span>
                          ) : (
                            <div className="max-w-none text-foreground">
                              <ReactMarkdown
                                components={{
                                  p: ({ children }) => (
                                    <p className="mb-2 leading-relaxed last:mb-0">
                                      {children}
                                    </p>
                                  ),
                                  strong: ({ children }) => (
                                    <strong className="font-semibold text-foreground">
                                      {children}
                                    </strong>
                                  ),
                                  em: ({ children }) => (
                                    <em className="italic text-muted-foreground">
                                      {children}
                                    </em>
                                  ),
                                  ol: ({ children }) => (
                                    <ol className="my-2 list-decimal space-y-1.5 pl-4">
                                      {children}
                                    </ol>
                                  ),
                                  ul: ({ children }) => (
                                    <ul className="my-2 list-disc space-y-1.5 pl-4">
                                      {children}
                                    </ul>
                                  ),
                                  li: ({ children }) => (
                                    <li className="leading-relaxed">
                                      {children}
                                    </li>
                                  ),
                                  code: ({ children }) => (
                                    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
                                      {children}
                                    </code>
                                  ),
                                }}
                              >
                                {formatMarkdownText(msg.text)}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {chatLoading && (
                      <div className="flex items-center gap-1.5 p-1 text-[11px] text-muted-foreground italic">
                        <span className="size-1.5 animate-ping rounded-full bg-foreground" />
                        <span>Agent is reasoning...</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Chat Input Field */}
                <div className="flex items-center gap-2">
                  <Input
                    type="text"
                    id="copilot-chat-input"
                    aria-label="Ask Fleet Copilot"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                    placeholder="Ask about risk, spare parts, or downtime..."
                    className="flex-1 bg-background text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleSendChat()}
                    disabled={chatLoading || !chatInput.trim()}
                    className="cursor-pointer"
                  >
                    <Send />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions Footer */}
        {!autoSuccess && !analyzing && (
          <DialogFooter className="shrink-0 sm:justify-between">
            {currentDiag.noServiceNeeded ? (
              <>
                <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>
                    Unit Operational &bull; No CMMS Work Order Required (In-cab
                    derate advisory active)
                  </span>
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={onClose}
                  className="cursor-pointer"
                >
                  <Check />
                  Acknowledge &amp; Close
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  className="cursor-pointer"
                >
                  Dismiss
                </Button>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleEditManually}
                    title="Open Manual Form with these details pre-filled"
                    className="cursor-pointer"
                  >
                    <FileEdit />
                    Customize in Manual Form
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={
                      currentDiag.stockoutCritical ? "destructive" : "default"
                    }
                    onClick={handleAutoDispatch}
                    disabled={submittingAuto}
                    className="cursor-pointer"
                  >
                    {currentDiag.stockoutCritical ? (
                      <AlertTriangle />
                    ) : (
                      <Sparkles />
                    )}
                    <span>
                      {submittingAuto
                        ? currentDiag.stockoutCritical
                          ? "Dispatching Emergency PO..."
                          : "Queueing to CMMS..."
                        : currentDiag.stockoutCritical
                          ? "Dispatch Emergency PO & Hold Rig"
                          : "Authorize & Queue to CMMS Hub"}
                    </span>
                  </Button>
                </div>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
