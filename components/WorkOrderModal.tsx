"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, Package, Wrench } from "lucide-react";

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
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

interface WorkOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  unitId?: string;
  initialValues?: {
    unit?: string;
    title?: string;
    category?: string;
    priority?: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
    partCode?: string;
    assignedRig?: string;
    notes?: string;
  };
}

export default function WorkOrderModal({
  isOpen,
  onClose,
  unitId,
  initialValues,
}: WorkOrderModalProps) {
  const [targetUnit, setTargetUnit] = useState(unitId || "EX-04");
  const [priority, setPriority] = useState<
    "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"
  >("CRITICAL");
  const [title, setTitle] = useState(
    "Hydraulic Spool Valve Cavitation Emergency Flush"
  );
  const [category, setCategory] = useState("Hydraulic System");
  const [assignedRig, setAssignedRig] = useState(
    "Mobile Rig 3 (Lead: D. Miller)"
  );
  const [partCode, setPartCode] = useState("SAP-PARK-902-KIT");
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState(
    "Technician to verify 142 Hz cavitation threshold and perform oil purity sampling."
  );

  const [registeredAssets, setRegisteredAssets] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Load custom provisioned assets from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("terracortex_registered_assets");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRegisteredAssets(parsed.map((a: any) => a.id));
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, [isOpen]);

  useEffect(() => {
    if (initialValues) {
      if (initialValues.unit) setTargetUnit(initialValues.unit);
      if (initialValues.title) setTitle(initialValues.title);
      if (initialValues.category) setCategory(initialValues.category);
      if (initialValues.priority) setPriority(initialValues.priority);
      if (initialValues.partCode) setPartCode(initialValues.partCode);
      if (initialValues.assignedRig) setAssignedRig(initialValues.assignedRig);
      if (initialValues.notes) setNotes(initialValues.notes);
    } else if (unitId) {
      setTargetUnit(unitId);
    }
  }, [unitId, initialValues, isOpen]);

  const sapPartsList = [
    {
      code: "SAP-PARK-902-KIT",
      name: "Parker Spool Seal Kit #PS-902",
      location: "Bay 03 (Bin B-04)",
    },
    {
      code: "SAP-LUBE-PURGE-08",
      name: "Slew Bearing Grease Purge Pack #EP-2",
      location: "Bay 02 (Bin A-09)",
    },
    {
      code: "SAP-PARK-W200-HP",
      name: "Parker Boom Wiper Pack #W-200",
      location: "Bay 01 (Bin C-14)",
    },
    {
      code: "SAP-FLT-HYD-440",
      name: "High-Pressure Return Filter Element #FLT-440",
      location: "Bay 02 (Bin B-18)",
    },
    {
      code: "SAP-RAD-CORE-1250",
      name: "Hydraulic Oil Cooler Core #RAD-1250",
      location: "Yard Pallet 04",
    },
    {
      code: "SAP-RLF-350-CARTRIDGE",
      name: "Main Relief Valve Cartridge 350-Bar",
      location: "Bay 03 (Bin A-02)",
    },
  ];

  const defaultUnits = [
    "EX-04 • XCMG XE4000 Mining Shovel (Pit 4)",
    "EX-12 • XCMG XE7000 Mining Excavator (Pit 2)",
    "EX-17 • XCMG XE4000 Mining Shovel (Pit 2)",
    "EX-27 • XCMG XE2000 Mining Excavator (Pit 1)",
    "EX-08 • XCMG XE1250 Mining Excavator (Pit 4)",
    "EX-15 • XCMG XE2000 Mining Excavator (Pit 3)",
    "EX-19 • XCMG XE950G Heavy Excavator (Pit 3)",
    "EX-31 • XCMG XE700D Heavy Excavator (Pit 1)",
    "EX-33 • XCMG XE7000 Mining Excavator (Pit 3)",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const selectedPart = sapPartsList.find((p) => p.code === partCode);
      const res = await fetch("/api/work-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unit: targetUnit,
          model:
            targetUnit === "EX-04"
              ? "XCMG XE4000 Mining Shovel"
              : "XCMG Mining Heavy Rig",
          dtc: "MANUAL-DIRECTIVE-AUTH",
          diagnosis: notes || "Supervisor authorized manual maintenance directive.",
          part: selectedPart ? selectedPart.name : "Maintenance Consumables Pack",
          partNumber: partCode,
          assignedRig,
          category,
          priority,
          source: "MANUAL_SUPERVISOR",
        }),
      });

      if (res.ok) {
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          setSubmitting(false);
          onClose();
        }, 1500);
      } else {
        setSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gap-0 p-0 sm:max-w-xl">
        {/* Header */}
        <DialogHeader className="bg-muted/30 pr-12">
          <div className="flex items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground">
              <Wrench className="size-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-medium">
                Manual CMMS Work Order
              </DialogTitle>
              <DialogDescription className="text-xs">
                Supervisor Service Authorisation &amp; Dispatch Form
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {submitted ? (
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CheckCircle2 className="text-emerald-500" />
              </EmptyMedia>
              <EmptyTitle className="font-heading">
                Work Order Created Successfully!
              </EmptyTitle>
              <EmptyDescription className="max-w-sm text-xs">
                Work Order officially published to{" "}
                <strong className="text-foreground">Maintenance CMMS Hub</strong>.
                Notification sent to {assignedRig}.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-3.5 p-5 text-xs">
              {/* Row 1: Target Unit & Priority */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="wo-target-unit"
                    className="block font-mono text-[10px] text-muted-foreground uppercase"
                  >
                    Target Machine Asset
                  </label>
                  <NativeSelect
                    id="wo-target-unit"
                    value={targetUnit}
                    onChange={(e) => setTargetUnit(e.target.value)}
                    className="text-xs font-medium"
                  >
                    {defaultUnits.map((item) => {
                      const uId = item.split(" ")[0];
                      return (
                        <option key={uId} value={uId}>
                          {item}
                        </option>
                      );
                    })}
                    {registeredAssets
                      .filter((id) => !defaultUnits.some((d) => d.startsWith(id)))
                      .map((id) => (
                        <option key={id} value={id}>
                          {id} • Provisioned Excavator Asset
                        </option>
                      ))}
                  </NativeSelect>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="wo-priority"
                    className="block font-mono text-[10px] text-muted-foreground uppercase"
                  >
                    Severity Priority Rating
                  </label>
                  <NativeSelect
                    id="wo-priority"
                    value={priority}
                    onChange={(e: any) => setPriority(e.target.value)}
                    className="text-xs font-medium"
                  >
                    <option value="CRITICAL">
                      CRITICAL • Immediate Machine Stop
                    </option>
                    <option value="HIGH">
                      HIGH • Shift Swap Service Window
                    </option>
                    <option value="MEDIUM">
                      MEDIUM • 24-Hour Maintenance Cycle
                    </option>
                    <option value="LOW">LOW • Next Scheduled PM Interval</option>
                  </NativeSelect>
                </div>
              </div>

              {/* Row 2: Title / Directive */}
              <div className="space-y-1.5">
                <label
                  htmlFor="wo-title"
                  className="block font-mono text-[10px] text-muted-foreground uppercase"
                >
                  Operational Work Directive Title
                </label>
                <Input
                  id="wo-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. Emergency Spool Valve Replacement & Flush"
                  className="text-xs font-medium"
                />
              </div>

              {/* Row 3: Subsystem Category & Assigned Rig */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="wo-category"
                    className="block font-mono text-[10px] text-muted-foreground uppercase"
                  >
                    Machine Subsystem Category
                  </label>
                  <NativeSelect
                    id="wo-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="text-xs"
                  >
                    <option value="Hydraulic System">
                      Hydraulic System &amp; Spool Valves
                    </option>
                    <option value="Mechanical Transmission">
                      Slew Bearing &amp; Swing Drive
                    </option>
                    <option value="Hydraulic Actuators">
                      Boom/Arm/Bucket Cylinder Seals
                    </option>
                    <option value="Cooling & Heat Exchanger">
                      Oil Cooler &amp; Radiator Package
                    </option>
                    <option value="Engine & Powerpack">
                      Diesel Powerpack &amp; Turbocharger
                    </option>
                    <option value="Structural Integrity">
                      Bucket Tooth Pack &amp; Track Linkage
                    </option>
                  </NativeSelect>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="wo-assigned-rig"
                    className="block font-mono text-[10px] text-muted-foreground uppercase"
                  >
                    Assigned Field Crew / Mobile Rig
                  </label>
                  <NativeSelect
                    id="wo-assigned-rig"
                    value={assignedRig}
                    onChange={(e) => setAssignedRig(e.target.value)}
                    className="text-xs"
                  >
                    <option value="Mobile Rig 3 (Lead: D. Miller)">
                      Mobile Rig 3 (Lead: D. Miller • Bay 3)
                    </option>
                    <option value="Mobile Rig 1 (Lead: K. Johansen)">
                      Mobile Rig 1 (Lead: K. Johansen • Bay 1)
                    </option>
                    <option value="Mobile Rig 2 (Lead: S. Tanaka)">
                      Mobile Rig 2 (Lead: S. Tanaka • Bay 2)
                    </option>
                    <option value="Workshop Bay 2 (Heavy Overhaul)">
                      Workshop Bay 2 (Heavy Component Overhaul)
                    </option>
                  </NativeSelect>
                </div>
              </div>

              {/* Row 4: Required Spare Part from SAP Catalog */}
              <div className="space-y-2 border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground uppercase">
                  <Package className="size-3.5 text-foreground" />
                  <span>Required Spare Part (SAP ERP Catalog)</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <NativeSelect
                      id="wo-part-code"
                      aria-label="Required SAP spare part"
                      value={partCode}
                      onChange={(e) => setPartCode(e.target.value)}
                      className="bg-background text-xs"
                    >
                      {sapPartsList.map((p) => (
                        <option key={p.code} value={p.code}>
                          {p.name} — {p.location}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>

                  <div>
                    <Input
                      id="wo-part-qty"
                      aria-label="Spare part quantity"
                      type="number"
                      min="1"
                      max="10"
                      value={qty}
                      onChange={(e) => setQty(parseInt(e.target.value) || 1)}
                      className="bg-background text-center font-mono text-xs tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Row 5: Notes */}
              <div className="space-y-1.5">
                <label
                  htmlFor="wo-notes"
                  className="block font-mono text-[10px] text-muted-foreground uppercase"
                >
                  Technician Notes &amp; Safety Instructions
                </label>
                <Textarea
                  id="wo-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter specific torque values, safety isolation procedures..."
                  className="text-xs"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <DialogFooter className="sm:justify-between">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Direct Sync with CMMS Inbox</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="cursor-pointer"
                >
                  <Wrench />
                  <span>
                    {submitting ? "Submitting..." : "Submit to CMMS Inbox"}
                  </span>
                </Button>
              </div>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
