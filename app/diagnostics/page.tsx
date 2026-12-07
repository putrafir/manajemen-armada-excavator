"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Clock,
  Cpu,
  FileText,
  Layers,
  ShieldAlert,
  Sparkles,
  Wrench,
} from "lucide-react";

import CopilotAgentModal from "@/components/CopilotAgentModal";
import WorkOrderModal from "@/components/WorkOrderModal";
import { DashboardCard } from "@/components/dashboard-card";
import { AppToast } from "@/components/shared/app-toast";
import { HairlineGrid } from "@/components/shared/hairline-grid";
import { KpiCard } from "@/components/shared/kpi-card";
import { PageHeaderCard } from "@/components/shared/page-header-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTelemetry } from "@/context/TelemetryContext";
import { cn } from "@/lib/utils";

export interface FleetUnitInfo {
  id: string;
  model: string;
  sn: string;
  site: string;
  rock: string;
  rockMpa: number;
  cmsi: number;
  status: "critical" | "high" | "nominal";
  component: string;
  faultSummary: string;
  peakHz: number;
  pressureMpa: number;
  tempC: number;
  hours: number;
}

// Generate the 52-unit fleet systematically
const generateFleet = (): FleetUnitInfo[] => {
  const units: FleetUnitInfo[] = [];

  units.push({
    id: "EX-04",
    model: "XCMG XE4000 Mining Shovel",
    sn: "XCMG-8829-PX",
    site: "Pit 4 North Bench",
    rock: "Hard Basalt",
    rockMpa: 184,
    cmsi: 94.0,
    status: "critical",
    component: "Hydraulic Spool Valve",
    faultSummary: "142 Hz cavitation resonance & valve relief vent",
    peakHz: 142,
    pressureMpa: 34.8,
    tempC: 96.4,
    hours: 4210,
  });

  units.push({
    id: "EX-17",
    model: "XCMG XE4000 Mining Shovel",
    sn: "XCMG-4412-MK",
    site: "Pit 2 Deep Sump",
    rock: "Quartz Basalt",
    rockMpa: 178,
    cmsi: 92.4,
    status: "critical",
    component: "Main Relief Valve",
    faultSummary: "155 Hz acoustic valve flutter & high-pressure surge",
    peakHz: 155,
    pressureMpa: 34.2,
    tempC: 94.1,
    hours: 3890,
  });

  units.push({
    id: "EX-33",
    model: "XCMG XE7000 Mining Excavator",
    sn: "XCMG-7733-PL",
    site: "Pit 3 East Highwall",
    rock: "Banded Iron Formation",
    rockMpa: 162,
    cmsi: 91.0,
    status: "critical",
    component: "Slew Pinion Gearbox",
    faultSummary: "138 Hz harmonic pinion shock on steep ramp grade",
    peakHz: 138,
    pressureMpa: 32.5,
    tempC: 92.8,
    hours: 5120,
  });

  units.push({
    id: "EX-12",
    model: "XCMG XE7000 Mining Excavator",
    sn: "XCMG-7104-AZ",
    site: "Pit 2 West Bench",
    rock: "Banded Iron Formation",
    rockMpa: 145,
    cmsi: 93.8,
    status: "critical",
    component: "Slew Ring Bearing",
    faultSummary: "88 Hz raceway micro-pitting & severe grease starvation",
    peakHz: 88,
    pressureMpa: 33.4,
    tempC: 91.1,
    hours: 6840,
  });

  units.push({
    id: "EX-27",
    model: "XCMG XE2000 Mining Excavator",
    sn: "XCMG-2741-BK",
    site: "Pit 1 North Cut",
    rock: "Quartzite Vein",
    rockMpa: 138,
    cmsi: 90.6,
    status: "critical",
    component: "Boom Cylinder Pack",
    faultSummary: "42 Hz bypass flutter & 18.2 L/min internal drop",
    peakHz: 42,
    pressureMpa: 32.1,
    tempC: 89.3,
    hours: 5110,
  });

  units.push({
    id: "EX-08",
    model: "XCMG XE1250 Mining Excavator",
    sn: "XCMG-8910-MT",
    site: "Pit 4 Waste Dump",
    rock: "Weathered Sandstone",
    rockMpa: 92,
    cmsi: 91.5,
    status: "critical",
    component: "Oil Cooler Exchanger",
    faultSummary:
      "28 Hz aerodynamic drag & radiator dust clogging thermal excursion",
    peakHz: 28,
    pressureMpa: 31.5,
    tempC: 98.4,
    hours: 8920,
  });

  units.push({
    id: "EX-15",
    model: "XCMG XE2000 Mining Excavator",
    sn: "XCMG-1520-QR",
    site: "Pit 3 South Ramp",
    rock: "Andesite",
    rockMpa: 122,
    cmsi: 74.5,
    status: "high",
    component: "Return Line Filter",
    faultSummary: "54 Hz differential pressure bypass alert",
    peakHz: 54,
    pressureMpa: 27.2,
    tempC: 82.5,
    hours: 4330,
  });

  units.push({
    id: "EX-41",
    model: "XCMG XE1250 Mining Excavator",
    sn: "XCMG-4109-TX",
    site: "Pit 5 Overburden",
    rock: "Sandstone Bed",
    rockMpa: 88,
    cmsi: 71.8,
    status: "high",
    component: "Slew Motor Seal Pack",
    faultSummary: "64 Hz seal vibration & shaft seal seepage",
    peakHz: 64,
    pressureMpa: 25.8,
    tempC: 79.4,
    hours: 7400,
  });

  const models = [
    "XCMG XE4000 Mining Shovel",
    "XCMG XE7000 Mining Excavator",
    "XCMG XE2000 Mining Excavator",
    "XCMG XE1250 Mining Excavator",
    "XCMG XE950G Heavy Excavator",
    "XCMG XE700D Heavy Excavator",
  ];
  const rocks = [
    "Soft Overburden",
    "Shale & Silt",
    "Clay Bed",
    "Weathered Sandstone",
    "Alluvial Gravel",
  ];

  for (let i = 1; i <= 52; i++) {
    const id = `EX-${i < 10 ? "0" + i : i}`;
    if (units.some((u) => u.id === id)) continue;

    const mod = models[i % models.length];
    const rock = rocks[i % rocks.length];
    const cmsi = Number((28.0 + ((i * 3.7) % 28.0)).toFixed(1));
    const hz = 12 + (i % 8);

    units.push({
      id,
      model: mod,
      sn: `XCMG-${8000 + i}-OP`,
      site: `Sector ${(i % 5) + 1} Bench`,
      rock,
      rockMpa: 35 + (i % 30),
      cmsi,
      status: "nominal",
      component: "Powerpack & Main Hydraulics",
      faultSummary: "Operating within nominal OEM baseline envelope",
      peakHz: hz,
      pressureMpa: Number((19.5 + (i % 4)).toFixed(1)),
      tempC: Number((66.0 + (i % 10)).toFixed(1)),
      hours: 1200 + i * 110,
    });
  }

  units.sort((a, b) => b.cmsi - a.cmsi);
  return units;
};

const ALL_FLEET_UNITS = generateFleet();

interface AnomalyLog {
  id: string;
  time: string;
  unit: string;
  subsystem: string;
  description: string;
  severity: "critical" | "high" | "resolved";
  cmsi: number;
}

const mockLogs: AnomalyLog[] = [
  {
    id: "LOG-9921",
    time: "23:42:15",
    unit: "EX-04",
    subsystem: "Hydraulic Spool Valve",
    description: "142 Hz cavitation resonance (34.8 MPa)",
    severity: "critical",
    cmsi: 94,
  },
  {
    id: "LOG-9918",
    time: "23:18:04",
    unit: "EX-04",
    subsystem: "Manifold Fluid Temp",
    description: "Thermal excursion 96.4°C (>85°C threshold)",
    severity: "high",
    cmsi: 91,
  },
  {
    id: "LOG-9912",
    time: "23:05:40",
    unit: "EX-17",
    subsystem: "Main Relief Valve",
    description: "155 Hz pressure wave oscillation during hard stall",
    severity: "critical",
    cmsi: 92,
  },
  {
    id: "LOG-9908",
    time: "22:58:19",
    unit: "EX-33",
    subsystem: "Slew Pinion Gearbox",
    description: "138 Hz harmonic shockwave on grade transition",
    severity: "critical",
    cmsi: 91,
  },
  {
    id: "LOG-9905",
    time: "22:50:11",
    unit: "EX-12",
    subsystem: "Slew Gearbox Bearing",
    description: "Harmonic radial vibration 4.8 mm/s @ 88 Hz",
    severity: "high",
    cmsi: 83,
  },
  {
    id: "LOG-9892",
    time: "21:30:45",
    unit: "EX-27",
    subsystem: "Distributor O-Ring",
    description: "Internal bypass flow drop 12.4 L/min @ 42 Hz",
    severity: "high",
    cmsi: 79,
  },
  {
    id: "LOG-9870",
    time: "20:15:00",
    unit: "EX-08",
    subsystem: "Hydraulic Oil Cooler",
    description: "Radiator dust clogging, delta heat excursion",
    severity: "high",
    cmsi: 76,
  },
  {
    id: "LOG-9852",
    time: "19:42:10",
    unit: "EX-15",
    subsystem: "Return Line Filter",
    description: "Filter delta P high warning, 54 Hz flutter",
    severity: "high",
    cmsi: 74,
  },
  {
    id: "LOG-9844",
    time: "19:04:22",
    unit: "EX-31",
    subsystem: "Cooler Exchanger",
    description: "Debris blockage cleared, operating nominal",
    severity: "resolved",
    cmsi: 38,
  },
];

export default function DiagnosticsPage() {
  const { telemetry } = useTelemetry();
  const [activeUnitId, setActiveUnitId] = useState<string>("EX-04");

  // Modals & Navigation sync
  const [modalOpen, setModalOpen] = useState(false);
  const [modalUnit, setModalUnit] = useState("EX-04");
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotUnit, setCopilotUnit] = useState("EX-04");
  const [copilotPrefill, setCopilotPrefill] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [customAssets, setCustomAssets] = useState<any[]>([]);

  // Synchronize unit from URL query param (e.g. /diagnostics?unit=EX-12)
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const u = params.get("unit");
      if (u) {
        setActiveUnitId(u);
      }
    }
  }, []);

  // Ingest custom provisioned excavators from registry
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem("terracortex_registered_assets");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setCustomAssets(parsed);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const openWorkOrder = (unit: string) => {
    setModalUnit(unit);
    setModalOpen(true);
  };

  const openCopilot = (unit: string) => {
    setCopilotUnit(unit);
    setCopilotOpen(true);
  };

  // Sync live telemetry for EX-04 if present
  const ex04Live = telemetry?.units["EX-04"];
  const fleetList = useMemo(() => {
    const list: FleetUnitInfo[] = ALL_FLEET_UNITS.map((u) => {
      if (u.id === "EX-04" && ex04Live) {
        return {
          ...u,
          cmsi: ex04Live.cmsi,
          status:
            ex04Live.cmsi >= 90
              ? "critical"
              : ex04Live.cmsi >= 70
                ? "high"
                : "nominal",
          pressureMpa: ex04Live.hydraulic_pressure_mpa,
          tempC: ex04Live.manifold_temp_c,
          peakHz: ex04Live.cavitation_freq_hz,
        };
      }
      return u;
    });

    // Append custom registered assets
    customAssets.forEach((ca) => {
      if (!list.some((u) => u.id === ca.id)) {
        list.push({
          id: ca.id,
          model: ca.model,
          sn: ca.vin || "VIN-CUSTOM",
          site: ca.site || "Active Mining Sector",
          rock: "Overburden Sandstone",
          rockMpa: 85,
          cmsi: 42.0,
          status: "nominal",
          component: "OEM Baseline Powertrain",
          faultSummary: "Commissioned & synchronized with Edge Gateway",
          peakHz: 18,
          pressureMpa: 21.4,
          tempC: 72.0,
          hours: ca.hours || 0,
        });
      }
    });

    return list;
  }, [ex04Live, customAssets]);

  const selectedUnit =
    fleetList.find((u) => u.id === activeUnitId) || fleetList[0];

  const curr = useMemo(() => {
    const isCrit = selectedUnit.cmsi >= 90;
    const isHigh = selectedUnit.cmsi >= 70;
    const isEx04 = selectedUnit.id === "EX-04";

    const spikeX = Math.min(
      350,
      Math.max(30, Math.round((selectedUnit.peakHz / 200) * 360) + 10)
    );
    const spikeY = isCrit ? 24 : isHigh ? 42 : 108;
    const spikePath = isCrit
      ? `M 10,135 Q ${spikeX - 60},130 ${spikeX - 25},120 L ${spikeX},${spikeY} L ${spikeX + 25},122 Q ${spikeX + 60},128 370,135`
      : isHigh
        ? `M 10,135 Q ${spikeX - 50},130 ${spikeX - 20},122 L ${spikeX},${spikeY} L ${spikeX + 20},124 Q ${spikeX + 50},130 370,135`
        : `M 10,135 Q 40,130 55,124 L ${spikeX},${spikeY} L 80,126 L 180,131 L 280,133 L 370,135`;

    const rulHours = isCrit
      ? Math.max(12, Math.round(48 - (selectedUnit.cmsi - 90) * 5))
      : isHigh
        ? Math.round(180 + (85 - selectedUnit.cmsi) * 15)
        : Math.round(3600 + (60 - selectedUnit.cmsi) * 80);

    const rootCauses = isCrit
      ? [
          {
            title: "Mechanical Stress Peak",
            val: `${selectedUnit.rockMpa} MPa Stratum Impact`,
            sub: `Exceeds recommended rating (+${Math.round((selectedUnit.rockMpa / 144 - 1) * 100)}%)`,
            crit: true,
          },
          {
            title: "Harmonic Acoustic Anomaly",
            val: `${selectedUnit.peakHz} Hz Peak Resonance`,
            sub: `Component vibration: ${selectedUnit.component}`,
            crit: true,
          },
          {
            title: "Component Fatigue Risk",
            val: `RUL < ${rulHours} Operating Hours`,
            sub: "Immediate breakdown hazard if unmitigated",
            crit: true,
          },
        ]
      : isHigh
        ? [
            {
              title: "Elevated Load Anomaly",
              val: `${selectedUnit.pressureMpa} MPa Operating Line`,
              sub: `Secondary harmonic detected on ${selectedUnit.component}`,
              crit: false,
            },
            {
              title: "Thermal & Vibration Delta",
              val: `${selectedUnit.tempC}°C Manifold Temperature`,
              sub: "Accelerated wear envelope observed",
              crit: false,
            },
            {
              title: "Scheduled Maintenance Window",
              val: `RUL ~ ${rulHours} Operating Hours`,
              sub: "Service recommended at shift change",
              crit: false,
            },
          ]
        : [
            {
              title: "Hydraulic Integrity Nominal",
              val: `${selectedUnit.pressureMpa} MPa Operating Pressure`,
              sub: "Within standard manufacturer efficiency band",
              crit: false,
            },
            {
              title: "Laminar Fluid & Dynamics",
              val: `${selectedUnit.peakHz} Hz Baseline Vibration`,
              sub: "Zero cavitation or structural harmonic spikes",
              crit: false,
            },
            {
              title: "Asset Mechanical Health",
              val: `RUL > ${rulHours} Operating Hours`,
              sub: "Healthy continuous operation authorized",
              crit: false,
            },
          ];

    const directives = isCrit
      ? [
          {
            id: 1,
            title: "Derate Digging Envelope Immediately",
            desc: `Instruct operator to limit breakout angle & avoid full-stroke stall against ${selectedUnit.rock}`,
            role: "Operator" as const,
          },
          {
            id: 2,
            title: `Pre-stage Service Pack for ${selectedUnit.component}`,
            desc: `Prepare mobile workshop rig and replacement kits at workshop staging area`,
            role: "Maintenance" as const,
          },
          {
            id: 3,
            title: `Issue Priority 1 CMMS Work Order (${selectedUnit.id})`,
            desc: `Dispatch field mechanics before fatigue threshold crosses critical rupture limit`,
            role: "Supervisor" as const,
          },
        ]
      : isHigh
        ? [
            {
              id: 1,
              title: "Limit Heavy Swing & Shock Cycle",
              desc: `Operate at max 80% throttle to dampen dynamic shocks on ${selectedUnit.component}`,
              role: "Operator" as const,
            },
            {
              id: 2,
              title: "Inspect Fluid Samples & Auto-Lube",
              desc: `Check viscosity and inspect line filters during next 30-minute scheduled refuel break`,
              role: "Maintenance" as const,
            },
            {
              id: 3,
              title: "Queue for Upcoming Shift Maintenance",
              desc: `Log into shift handover ledger and assign workshop slot for detailed ultrasound check`,
              role: "Supervisor" as const,
            },
          ]
        : [
            {
              id: 1,
              title: "Maintain Standard Production Rate",
              desc: `Operating within standard parameters in ${selectedUnit.site}`,
              role: "Operator" as const,
            },
            {
              id: 2,
              title: "Routine Daily Walkaround Greasing",
              desc: `Standard daily pre-shift inspection protocol`,
              role: "Maintenance" as const,
            },
            {
              id: 3,
              title: "Log Asset Telemetry to Fleet Ledger",
              desc: `100% mechanical availability reported`,
              role: "Supervisor" as const,
            },
          ];

    const numPart = parseInt(selectedUnit.id.replace("EX-", "")) || 4;

    return {
      id: selectedUnit.id,
      model: selectedUnit.model,
      sn: selectedUnit.sn,
      site: selectedUnit.site,
      rock: selectedUnit.rock,
      rockMpa: `${selectedUnit.rockMpa} MPa`,
      anomalyScore: isCrit ? `MSE 115.3` : isHigh ? `MSE 64.2` : `MSE 12.4`,
      anomalyBadge: isCrit
        ? "Critical Outlier"
        : isHigh
          ? "Elevated Load"
          : "Nominal Envelope",
      accelWear: isCrit
        ? "3.4x Velocity"
        : isHigh
          ? "1.6x Velocity"
          : "1.0x Baseline",
      wearDelta: isCrit
        ? "+1,640 hrs OEM Delta"
        : isHigh
          ? "+420 hrs OEM Delta"
          : "+0 hrs Baseline",
      rul: `${rulHours} Operating Hrs`,
      rulBadge: isCrit
        ? "Immediate Service"
        : isHigh
          ? "Scheduled Service"
          : "Healthy Fleet Asset",
      cmsi: selectedUnit.cmsi,
      stage1: `100Hz Ingest • ${selectedUnit.pressureMpa} MPa`,
      stage2: `${selectedUnit.rock} • ${selectedUnit.rockMpa} MPa`,
      stage3: isCrit
        ? `MSE 115.3 • ${selectedUnit.peakHz} Hz Peak`
        : isHigh
          ? `MSE 64.2 • ${selectedUnit.peakHz} Hz Spike`
          : `MSE 12.4 • ${selectedUnit.peakHz} Hz Normal`,
      stage4: `CMSI ${selectedUnit.cmsi} • Priority Rank`,
      rootCauses,
      directives,
      fftPeakText: `${selectedUnit.peakHz} Hz (${selectedUnit.component.split(" ")[0]})`,
      transducer: `Transducer HYD-${selectedUnit.id.replace("EX-", "")}-ACC (${selectedUnit.component})`,
      peakHz: `Peak: ${selectedUnit.peakHz} Hz`,
      spikeX,
      spikeY,
      spikePath,
      hydraulicPressure: selectedUnit.pressureMpa,
      pressureLimitPct: Math.round((selectedUnit.pressureMpa / 35.0) * 100),
      manifoldTemp: selectedUnit.tempC,
      boom:
        isEx04 && ex04Live
          ? ex04Live.kinematics.boom_angle
          : 34.8 + (numPart % 10),
      arm:
        isEx04 && ex04Live
          ? ex04Live.kinematics.arm_reach
          : 8.5 + (numPart % 5) * 0.2,
      bucket:
        isEx04 && ex04Live
          ? ex04Live.kinematics.bucket_angle
          : 82.0 + (numPart % 15),
      slew:
        isEx04 && ex04Live
          ? ex04Live.kinematics.slew_speed
          : 6.8 + (numPart % 4) * 0.4,
      isLive: isEx04,
    };
  }, [selectedUnit, ex04Live]);

  const unitLogs = mockLogs.filter((log) => log.unit === selectedUnit.id);

  const currTone =
    curr.cmsi >= 90 ? "critical" : curr.cmsi >= 70 ? "warning" : "nominal";
  const fftAccentHex =
    curr.cmsi >= 90 ? "#EF4444" : curr.cmsi >= 70 ? "#F59E0B" : "#10B981";

  return (
    <div className="pb-8">
      <HairlineGrid className="xl:grid-cols-12">
        {/* 1. Header Card */}
        <PageHeaderCard
          eyebrow={
            <>
              <span>Operations Intelligence Console</span>
              <span>&bull;</span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {selectedUnit.id}
              </Badge>
            </>
          }
          title={
            <span className="inline-flex items-center gap-2">
              <Cpu className="size-4 text-muted-foreground" />
              Perception &amp; DTC Diagnostics — {selectedUnit.id}
            </span>
          }
          description={`${selectedUnit.model} · ${selectedUnit.site} · Deterministic sensor telemetry, FFT acoustic vibration analysis, and J1939 fault diagnosis.`}
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/">
                <ArrowLeft className="size-3.5" />
                Fleet
              </Link>
            </Button>
          }
        />

        {/* 2. Top Summary KPI Row (4 Cards) */}
        <div className="col-span-full grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label="Target Unit"
            value={<span className="font-mono">{curr.id}</span>}
            suffix={
              <span className="max-w-[140px] truncate">{curr.model}</span>
            }
            footer={
              <span className="truncate font-mono text-[11px]">
                Sn: {curr.sn} ({curr.site})
              </span>
            }
          />

          <KpiCard
            label="Anomaly Reconstruction"
            value={curr.anomalyScore}
            valueClassName={
              currTone === "critical"
                ? "text-rose-600 dark:text-rose-400"
                : currTone === "warning"
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
            }
            footer={
              <span>
                {curr.anomalyBadge} (Threshold 0.0014)
              </span>
            }
          />

          <KpiCard
            label="CMSI Stress Index"
            value={curr.cmsi}
            suffix="/ 100"
            footer={
              <span>
                {curr.accelWear} ({curr.wearDelta})
              </span>
            }
          />

          <KpiCard
            label="Remaining Useful Life (RUL)"
            value={curr.rul}
            valueClassName={
              currTone === "critical"
                ? "text-rose-600 dark:text-rose-400"
                : currTone === "warning"
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
            }
            footer={
              <StatusBadge tone={currTone} className="text-[10px]">
                {curr.rulBadge}
              </StatusBadge>
            }
          />
        </div>

        {/* 3. Main Body (Single-Unit Focused Layout) */}
            {/* Left Column (7 cols) */}
            <div className="grid grid-cols-1 gap-px bg-border xl:col-span-7">
              {/* 4-Stage Reasoning Pipeline */}
              <DashboardCard className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between border-b py-3.5">
                  <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
                    <Layers className="size-3.5 text-muted-foreground" />
                    Deterministic Reasoning Chain ({curr.id})
                  </CardTitle>
                  <StatusBadge tone="nominal" className="font-mono text-[10px]">
                    Inference: 1.63ms
                  </StatusBadge>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
                    <div className="bg-background p-3.5">
                      <div className="font-mono text-[10px] text-muted-foreground uppercase">
                        Stage 01
                      </div>
                      <div className="mt-1 text-xs font-medium text-foreground">
                        Signal Extraction
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                        {curr.stage1}
                      </div>
                    </div>

                    <div className="bg-background p-3.5">
                      <div className="font-mono text-[10px] text-muted-foreground uppercase">
                        Stage 02
                      </div>
                      <div className="mt-1 text-xs font-medium text-foreground">
                        Lithology 1D-CNN
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                        {curr.stage2}
                      </div>
                    </div>

                    <div
                      className={cn(
                        "p-3.5",
                        currTone === "critical"
                          ? "bg-rose-500/5"
                          : currTone === "warning"
                            ? "bg-amber-500/5"
                            : "bg-background"
                      )}
                    >
                      <div className="font-mono text-[10px] text-muted-foreground uppercase">
                        Stage 03
                      </div>
                      <div className="mt-1 text-xs font-medium text-foreground">
                        Autoencoder
                      </div>
                      <div
                        className={cn(
                          "mt-1 font-mono text-[10px]",
                          currTone === "critical"
                            ? "text-rose-600 dark:text-rose-400"
                            : currTone === "warning"
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-muted-foreground"
                        )}
                      >
                        {curr.stage3}
                      </div>
                    </div>

                    <div className="bg-muted/30 p-3.5">
                      <div className="font-mono text-[10px] text-muted-foreground uppercase">
                        Stage 04
                      </div>
                      <div className="mt-1 text-xs font-medium text-foreground">
                        CMSI Index
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-foreground">
                        {curr.stage4}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </DashboardCard>

              {/* Root-Cause Mechanical Summary */}
              <DashboardCard className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between border-b py-3.5">
                  <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
                    <ShieldAlert
                      className={cn(
                        "size-3.5",
                        currTone === "critical"
                          ? "text-rose-500"
                          : currTone === "warning"
                            ? "text-amber-500"
                            : "text-emerald-500"
                      )}
                    />
                    Root-Cause Mechanical Analysis
                  </CardTitle>
                  <StatusBadge tone={currTone} className="font-mono text-[10px]">
                    {curr.cmsi >= 90
                      ? "CRITICAL FAULT"
                      : curr.cmsi >= 70
                        ? "ELEVATED RISK"
                        : "NOMINAL HEALTH"}
                  </StatusBadge>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-3">
                    {curr.rootCauses.map((rc, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "p-3.5 text-xs",
                          rc.crit ? "bg-rose-500/5" : "bg-background"
                        )}
                      >
                        <div
                          className={cn(
                            "font-mono text-[10px] uppercase",
                            rc.crit
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-muted-foreground"
                          )}
                        >
                          {rc.title}
                        </div>
                        <div className="mt-1 font-medium text-foreground">
                          {rc.val}
                        </div>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">
                          {rc.sub}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </DashboardCard>

              {/* Prescriptive Engineering Directives */}
              <DashboardCard className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between border-b py-3.5">
                  <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
                    <Wrench className="size-3.5 text-muted-foreground" />
                    Prescriptive Operational Directives ({curr.id})
                  </CardTitle>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {curr.directives.length} Prescribed Actions
                  </span>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-border text-xs">
                    {curr.directives.map((dir) => (
                      <div
                        key={dir.id}
                        className="flex items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm border bg-muted font-mono text-[10px] font-medium text-foreground">
                            {dir.id}
                          </span>
                          <div>
                            <div className="font-medium text-foreground">
                              {dir.title}
                            </div>
                            <div className="mt-0.5 text-[11px] text-muted-foreground">
                              {dir.desc}
                            </div>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="shrink-0 font-mono text-[10px]"
                        >
                          {dir.role}
                        </Badge>
                      </div>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 border-t bg-muted/20 p-4">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => openCopilot(curr.id)}
                      className="cursor-pointer"
                    >
                      <Sparkles className="size-3.5" />
                      Ask CMMS Copilot ({curr.id})
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openWorkOrder(curr.id)}
                      className="cursor-pointer"
                    >
                      <Wrench className="size-3.5" />
                      Manual Work Order
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        alert(
                          `Telemetry Diagnostic Report for ${curr.id} exported successfully!`
                        )
                      }
                      className="cursor-pointer"
                    >
                      <FileText className="size-3.5" />
                      Export Telemetry Log
                    </Button>
                  </div>
                </CardContent>
              </DashboardCard>
            </div>

            {/* Right Column (5 cols): Oscilloscope & Live Gauges */}
            <div className="grid grid-cols-1 gap-px bg-border xl:col-span-5">
              {/* Oscilloscope */}
              <DashboardCard className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between border-b py-3.5">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Activity
                        className={cn(
                          "size-4",
                          currTone === "critical"
                            ? "text-rose-500"
                            : currTone === "warning"
                              ? "text-amber-500"
                              : "text-emerald-500"
                        )}
                      />
                      Acoustic FFT Spectrum
                    </CardTitle>
                    <CardDescription className="mt-0.5 font-mono text-[10px]">
                      {curr.transducer}
                    </CardDescription>
                  </div>
                  <StatusBadge tone={currTone} className="font-mono text-[10px]">
                    {curr.peakHz}
                  </StatusBadge>
                </CardHeader>

                <CardContent className="p-4">
                  <div className="relative overflow-hidden border bg-muted/30 p-3 pt-6">
                    <div className="absolute top-1.5 right-2.5 font-mono text-[9px] text-muted-foreground">
                      BANDWIDTH: 0 - 200 Hz
                    </div>

                    <svg viewBox="0 0 380 150" className="h-40 w-full">
                      <defs>
                        <linearGradient
                          id="specGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor={fftAccentHex}
                            stopOpacity="0.35"
                          />
                          <stop
                            offset="100%"
                            stopColor={fftAccentHex}
                            stopOpacity="0.0"
                          />
                        </linearGradient>
                      </defs>

                      {/* Grid */}
                      <line
                        x1="0"
                        y1="30"
                        x2="380"
                        y2="30"
                        stroke="var(--border)"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="0"
                        y1="70"
                        x2="380"
                        y2="70"
                        stroke="var(--border)"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="0"
                        y1="110"
                        x2="380"
                        y2="110"
                        stroke="var(--border)"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="100"
                        y1="0"
                        x2="100"
                        y2="150"
                        stroke="var(--border)"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="200"
                        y1="0"
                        x2="200"
                        y2="150"
                        stroke="var(--border)"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="300"
                        y1="0"
                        x2="300"
                        y2="150"
                        stroke="var(--border)"
                        strokeDasharray="3 3"
                      />

                      {/* Baseline */}
                      <path
                        d="M 10,130 Q 80,120 150,125 T 270,128 T 370,132"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        opacity="0.45"
                      />

                      {/* Harmonic Spike */}
                      <path d={curr.spikePath} fill="url(#specGrad)" />
                      <path
                        d={curr.spikePath}
                        fill="none"
                        stroke={fftAccentHex}
                        strokeWidth="2.2"
                      />

                      <circle
                        cx={curr.spikeX}
                        cy={curr.spikeY}
                        r="4"
                        fill={fftAccentHex}
                      />
                      <circle
                        cx={curr.spikeX}
                        cy={curr.spikeY}
                        r="8"
                        fill="none"
                        stroke={fftAccentHex}
                        strokeWidth="1.5"
                        className="animate-ping"
                      />
                      <text
                        x={Math.min(255, Math.max(10, curr.spikeX - 45))}
                        y={Math.max(16, curr.spikeY - 8)}
                        fill={fftAccentHex}
                        fontSize="10"
                        fontWeight="600"
                      >
                        {curr.fftPeakText}
                      </text>
                    </svg>

                    <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground">
                      <span>0 Hz</span>
                      <span>50 Hz</span>
                      <span>100 Hz</span>
                      <span>150 Hz</span>
                      <span>200 Hz</span>
                    </div>
                  </div>
                </CardContent>
              </DashboardCard>

              {/* Live Sensor Stream Gauges */}
              <DashboardCard className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between border-b py-3.5">
                  <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
                    <Activity className="size-3.5 text-emerald-500" />
                    Sensor Telemetry Stream ({curr.id})
                  </CardTitle>
                  <StatusBadge tone="nominal" dot pulse className="text-[10px]">
                    {curr.isLive ? "Live CAN-Bus (100Hz)" : "ECU Telemetry Line"}
                  </StatusBadge>
                </CardHeader>

                <CardContent className="space-y-4 p-4 text-xs">
                  {/* Pressure Gauge */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">
                        Hydraulic Relief Pressure
                      </span>
                      <span
                        className={cn(
                          "font-mono font-medium tabular-nums",
                          curr.hydraulicPressure >= 30
                            ? "text-rose-600 dark:text-rose-400"
                            : curr.hydraulicPressure >= 26
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-foreground"
                        )}
                      >
                        {curr.hydraulicPressure} MPa ({curr.pressureLimitPct}%
                        limit)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          curr.hydraulicPressure >= 30
                            ? "bg-rose-500"
                            : curr.hydraulicPressure >= 26
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                        )}
                        style={{
                          width: `${Math.min(100, curr.pressureLimitPct)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Manifold Temp */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">
                        Manifold Oil Temperature
                      </span>
                      <span
                        className={cn(
                          "font-mono font-medium tabular-nums",
                          curr.manifoldTemp >= 85
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-foreground"
                        )}
                      >
                        {curr.manifoldTemp}°C (Safe: 85°C)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          curr.manifoldTemp >= 85
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        )}
                        style={{
                          width: `${Math.min(100, (curr.manifoldTemp / 120) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Kinematics */}
                  <div className="space-y-2 pt-1">
                    <div className="font-mono text-[10px] text-muted-foreground uppercase">
                      IMU Kinematics Readout
                    </div>
                    <div className="grid grid-cols-4 gap-px bg-border p-px text-center">
                      <div className="bg-background p-2.5">
                        <div className="text-[10px] text-muted-foreground">
                          Boom
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
                          {curr.boom}°
                        </div>
                      </div>
                      <div className="bg-background p-2.5">
                        <div className="text-[10px] text-muted-foreground">
                          Arm
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
                          {curr.arm}m
                        </div>
                      </div>
                      <div className="bg-background p-2.5">
                        <div className="text-[10px] text-muted-foreground">
                          Bucket
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
                          {curr.bucket}°
                        </div>
                      </div>
                      <div className="bg-background p-2.5">
                        <div className="text-[10px] text-muted-foreground">
                          Slew
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
                          {curr.slew} rpm
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </DashboardCard>

              {/* Compact Unit DTC History Card (Specific to Active Unit Only) */}
              <DashboardCard className="gap-0">
                <CardHeader className="flex flex-row items-center justify-between border-b py-3.5">
                  <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
                    <Clock className="size-3.5 text-muted-foreground" />
                    Unit DTC History ({curr.id})
                  </CardTitle>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {unitLogs.length} {unitLogs.length === 1 ? "Event" : "Events"}
                  </Badge>
                </CardHeader>
                <CardContent className="p-0">
                  {unitLogs.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                      No DTC fault triggers recorded for{" "}
                      <span className="font-mono text-foreground">{curr.id}</span>.
                    </div>
                  ) : (
                    <div className="divide-y divide-border text-xs">
                      {unitLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex items-start justify-between gap-3 px-4 py-3"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground">
                                {log.subsystem}
                              </span>
                              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                                {log.time}
                              </span>
                            </div>
                            <p className="text-[11px] leading-snug text-muted-foreground">
                              {log.description}
                            </p>
                          </div>
                          <StatusBadge
                            tone={
                              log.severity === "critical"
                                ? "critical"
                                : log.severity === "high"
                                  ? "warning"
                                  : "nominal"
                            }
                            className="shrink-0 font-mono text-[10px]"
                          >
                            {log.severity === "critical"
                              ? "CRITICAL"
                              : log.severity === "high"
                                ? "ELEVATED"
                                : "RESOLVED"}
                          </StatusBadge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </DashboardCard>
            </div>
      </HairlineGrid>

      {/* Toast Alert Banner */}
      {toastMessage && (
        <AppToast
          title="Work Order Published"
          message={toastMessage}
          onClose={() => setToastMessage(null)}
        />
      )}

      {/* Work Order Modal */}
      <WorkOrderModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setCopilotPrefill(null);
        }}
        unitId={modalUnit}
        initialValues={copilotPrefill || undefined}
      />

      {/* Copilot Agent Modal */}
      <CopilotAgentModal
        isOpen={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        onApprove={(action, payload) => {
          if (action === "AUTO_DISPATCHED") {
            setToastMessage(
              `Work Order for ${copilotUnit} queued into CMMS Hub! Awaiting workshop dispatch.`
            );
            setTimeout(() => setToastMessage(null), 5000);
          } else if (action === "EDIT_MANUAL") {
            setCopilotPrefill(payload);
            setModalUnit(copilotUnit);
            setModalOpen(true);
          }
        }}
        unitId={copilotUnit}
      />
    </div>
  );
}
