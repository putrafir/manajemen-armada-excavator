"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Compass,
  Layers,
  MapPin,
  Mountain,
  Navigation,
  PhoneCall,
  Radio,
  ShieldAlert,
  Truck,
  X,
} from "lucide-react";

import { DashboardCard } from "@/components/dashboard-card";
import { HairlineGrid } from "@/components/shared/hairline-grid";
import { PageHeaderCard } from "@/components/shared/page-header-card";
import { SegmentedTabs } from "@/components/shared/segmented-tabs";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTelemetry } from "@/context/TelemetryContext";
import { cn } from "@/lib/utils";

interface PitConfig {
  id: string;
  name: string;
  code: string;
  coords: string;
  elevationDatum: string;
  heading: string;
  rockStratum: string;
  rockMpa: number;
  baseColor: string;
  description: string;
  units: {
    id: string;
    x: number;
    y: number;
    status: "critical" | "warning" | "nominal";
    cmsi: number;
    model: string;
    sn: string;
    badge: string;
    title: string;
    detail: string;
    site: string;
    elevation: string;
    rock: string;
    rockRisk: string;
    slopeFos: string;
    operator: string;
    shift: string;
    vhfChannel: string;
    pairedTruck: string;
    cycleProgress: string;
  }[];
}

export default function FleetMapPage() {
  const [activePitId, setActivePitId] = useState<string>("pit-4");
  const [selectedUnitId, setSelectedUnitId] = useState<string>("EX-04");
  const [dispatchAlert, setDispatchAlert] = useState<string | null>(null);

  // Synchronize active pit and selected machine from URL query
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const p = params.get("pit");
      if (p) setActivePitId(p);
      const u = params.get("unit");
      if (u) setSelectedUnitId(u);
    }
  }, []);

  // Layer toggles
  const [layerThermal] = useState(false);
  void layerThermal;
  const [layerCavitation, setLayerCavitation] = useState(true);
  const [layerContours, setLayerContours] = useState(true);

  const { telemetry, pitScope, setPitScope } = useTelemetry();

  const ex04Live = telemetry?.units["EX-04"];
  const ex04Cmsi = ex04Live?.cmsi ?? 94.0;
  const ex04Status: "critical" | "warning" | "nominal" =
    ex04Cmsi >= 90 ? "critical" : ex04Cmsi >= 70 ? "warning" : "nominal";

  const pits: Record<string, PitConfig> = {
    "pit-4": {
      id: "pit-4",
      name: "Pilbara Pit 4 — North Extraction Basin",
      code: "PIL-PIT-04",
      coords: "23°14'42\"S, 119°54'18\"E",
      elevationDatum: "-140.40m RL Floor",
      heading: "042° NNE",
      rockStratum: "Dense Basalt (184 MPa)",
      rockMpa: 184,
      baseColor: "#F8FAFC",
      description:
        "Deep open-cut basin with high compressive basalt strata and active loading benches.",
      units: [
        {
          id: "EX-04",
          x: 440,
          y: 390,
          status: ex04Status,
          cmsi: ex04Cmsi,
          model: "XCMG XE4000 Mining Shovel",
          sn: "XCMG-8829-PX",
          badge:
            ex04Status === "critical"
              ? "Critical Anomaly"
              : ex04Status === "warning"
                ? "Elevated Load"
                : "Nominal State",
          title:
            ex04Status === "critical"
              ? "Hydraulic Cavitation Detected"
              : ex04Status === "warning"
                ? "Elevated Hydraulic Load"
                : "Normal Hydraulic State",
          detail:
            ex04Live?.anomaly_detail ||
            "Relief pressure spike on 184 MPa Basalt stratum.",
          site: "Pit 4 Bench 12B (Floor)",
          elevation: "-140.40m RL",
          rock: "Hard Basalt (184 MPa)",
          rockRisk: "Extreme Compressive Wear (+28% limit)",
          slopeFos: "1.42 (Within Geotech Margin)",
          operator: "M. Kowalski",
          shift: "Shift Alpha (06:00 - 18:00)",
          vhfChannel: "Ch. 04 (North Pit Dispatch)",
          pairedTruck: "Cat 797F (HT-18)",
          cycleProgress: "14 of 24 Target Dumps",
        },
        {
          id: "EX-08",
          x: 580,
          y: 270,
          status: "critical",
          cmsi: 91.5,
          model: "XCMG XE1250 Mining Excavator",
          sn: "XCMG-8910-MT",
          badge: "Thermal Excursion",
          title: "Oil Cooler Radiator Thermal Spike",
          detail:
            "Severe thermal excursion 98.4°C exceeding relief limit near upper bench dump.",
          site: "Pit 4 Upper Waste Dump",
          elevation: "-60.20m RL",
          rock: "Weathered Sandstone (92 MPa)",
          rockRisk: "High Thermal Drag",
          slopeFos: "1.55 (High Stability)",
          operator: "S. Tanaka",
          shift: "Shift Alpha (06:00 - 18:00)",
          vhfChannel: "Ch. 04 (North Pit Dispatch)",
          pairedTruck: "Cat 789D (HT-22)",
          cycleProgress: "11 of 20 Target Dumps",
        },
        {
          id: "EX-31",
          x: 350,
          y: 470,
          status: "critical",
          cmsi: 90.2,
          model: "XCMG XE700D Heavy Excavator",
          sn: "XCMG-3108-OP",
          badge: "Pressure Surge",
          title: "Main Pump Delivery Pressure Spike",
          detail: "33.8 MPa relief surge detected during hard breakout cycle.",
          site: "Pit 4 South Access Ramp",
          elevation: "-85.00m RL",
          rock: "Clay & Silt Bed (36 MPa)",
          rockRisk: "Elevated Breakout Stress",
          slopeFos: "1.60 (Stable Ramp Margin)",
          operator: "K. Mensah",
          shift: "Shift Alpha (06:00 - 18:00)",
          vhfChannel: "Ch. 04 (North Pit Dispatch)",
          pairedTruck: "Hitachi EH5000 (HT-04)",
          cycleProgress: "20 of 24 Target Dumps",
        },
      ],
    },
    "pit-2": {
      id: "pit-2",
      name: "Pilbara Pit 2 — West Wall & Sump",
      code: "PIL-PIT-02",
      coords: "23°15'11\"S, 119°53'44\"E",
      elevationDatum: "-110.00m RL Intermediate",
      heading: "285° WNW",
      rockStratum: "Banded Iron Formation (145 MPa)",
      rockMpa: 145,
      baseColor: "#F1F5F9",
      description:
        "Steep terraced west wall with dynamic grade transit and high centrifugal slew stresses.",
      units: [
        {
          id: "EX-12",
          x: 480,
          y: 340,
          status: "critical",
          cmsi: 93.8,
          model: "XCMG XE7000 Mining Excavator",
          sn: "XCMG-7104-AZ",
          badge: "Critical Slew Shock",
          title: "Slew Bearing Harmonic Spike",
          detail:
            "88 Hz radial vibration on swing gear with severe centrifugal torque on -140m grade.",
          site: "Pit 2 Bench 09A",
          elevation: "-110.00m RL",
          rock: "Banded Iron Formation (145 MPa)",
          rockRisk: "Critical Slew Fatigue",
          slopeFos: "1.38 (Monitor Grade Slump)",
          operator: "R. Chen",
          shift: "Shift Alpha (06:00 - 18:00)",
          vhfChannel: "Ch. 02 (West Wall Dispatch)",
          pairedTruck: "Komatsu 930E (HT-09)",
          cycleProgress: "18 of 24 Target Dumps",
        },
        {
          id: "EX-17",
          x: 410,
          y: 430,
          status: "critical",
          cmsi: 92.4,
          model: "XCMG XE4000 Mining Shovel",
          sn: "XCMG-4412-MK",
          badge: "Relief Pressure Surge",
          title: "Main Relief Valve Flutter (155 Hz)",
          detail:
            "Heavy stall oscillation against hard Quartzite vein in deep sump.",
          site: "Pit 2 Deep Sump Floor",
          elevation: "-168.20m RL",
          rock: "Quartz Basalt (178 MPa)",
          rockRisk: "Extreme Stall Hazard",
          slopeFos: "1.36 (Deep Sump Margin)",
          operator: "J. Botha",
          shift: "Shift Alpha (06:00 - 18:00)",
          vhfChannel: "Ch. 02 (West Wall Dispatch)",
          pairedTruck: "Cat 797F (HT-12)",
          cycleProgress: "9 of 24 Target Dumps",
        },
      ],
    },
    "pit-1": {
      id: "pit-1",
      name: "Pilbara Pit 1 — North Cut Pre-Strip",
      code: "PIL-PIT-01",
      coords: "23°13'55\"S, 119°55'02\"E",
      elevationDatum: "-85.00m RL Pre-Strip",
      heading: "010° NNE",
      rockStratum: "Quartzite Vein (138 MPa)",
      rockMpa: 138,
      baseColor: "#F8FAFC",
      description:
        "Upper bench pre-stripping sector preparing bench lines for deep extraction.",
      units: [
        {
          id: "EX-27",
          x: 460,
          y: 360,
          status: "critical",
          cmsi: 90.6,
          model: "XCMG XE2000 Mining Excavator",
          sn: "XCMG-2741-BK",
          badge: "Cylinder Bypass",
          title: "Boom Cylinder Bypass Flow Drop",
          detail:
            "12.4 L/min internal drop detected during descent. Wiper pack wear.",
          site: "Pit 1 Bench 06C",
          elevation: "-85.00m RL",
          rock: "Quartzite Vein (138 MPa)",
          rockRisk: "Moderate Abrasive Friction",
          slopeFos: "1.45 (Stable)",
          operator: "L. Henderson",
          shift: "Shift Alpha (06:00 - 18:00)",
          vhfChannel: "Ch. 01 (Pre-Strip Dispatch)",
          pairedTruck: "Komatsu 830E (HT-07)",
          cycleProgress: "15 of 24 Target Dumps",
        },
      ],
    },
    "pit-3": {
      id: "pit-3",
      name: "Pilbara Pit 3 — East Highwall Sump",
      code: "PIL-PIT-03",
      coords: "23°15'38\"S, 119°56'20\"E",
      elevationDatum: "-125.50m RL Highwall",
      heading: "115° ESE",
      rockStratum: "Pyrite Shale (162 MPa)",
      rockMpa: 162,
      baseColor: "#F1F5F9",
      description:
        "Highwall extraction zone with radar slope displacement monitoring.",
      units: [
        {
          id: "EX-33",
          x: 430,
          y: 380,
          status: "critical",
          cmsi: 91.0,
          model: "XCMG XE7000 Mining Excavator",
          sn: "XCMG-7733-PL",
          badge: "Pinion Shock",
          title: "Slew Pinion Gearbox Shockwave",
          detail:
            "138 Hz harmonic pinion shock on grade transition. High structural stress.",
          site: "Pit 3 Bench 10 East",
          elevation: "-125.50m RL",
          rock: "Pyrite Shale (162 MPa)",
          rockRisk: "High Geotechnical Impact",
          slopeFos: "1.34 (Slope Radar Watch)",
          operator: "P. O'Connor",
          shift: "Shift Alpha (06:00 - 18:00)",
          vhfChannel: "Ch. 03 (East Pit Dispatch)",
          pairedTruck: "Cat 793F (HT-29)",
          cycleProgress: "8 of 20 Target Dumps",
        },
        {
          id: "EX-19",
          x: 570,
          y: 430,
          status: "critical",
          cmsi: 91.2,
          model: "XCMG XE950G Heavy Excavator",
          sn: "XCMG-9210-WD",
          badge: "Nominal State",
          title: "Standard Digging Cycle",
          detail:
            "Digging soft overburden bench. All sensor baselines nominal.",
          site: "Pit 3 Overburden Terrace",
          elevation: "-100.00m RL",
          rock: "Soft Overburden (48 MPa)",
          rockRisk: "Nominal Baseline",
          slopeFos: "1.48 (Safe)",
          operator: "D. Vance",
          shift: "Shift Alpha (06:00 - 18:00)",
          vhfChannel: "Ch. 03 (East Pit Dispatch)",
          pairedTruck: "Komatsu 830E (HT-15)",
          cycleProgress: "16 of 24 Target Dumps",
        },
      ],
    },
  };

  // Sync with global pit scope if selected from header
  React.useEffect(() => {
    if (pitScope && pitScope !== "ALL" && pits[pitScope]) {
      setActivePitId(pitScope);
      const targetPit = pits[pitScope];
      if (targetPit && targetPit.units.length > 0) {
        setSelectedUnitId(targetPit.units[0].id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pitScope]);

  const currentPit = pits[activePitId] || pits["pit-4"];
  const currentUnit =
    currentPit.units.find((u) => u.id === selectedUnitId) ||
    currentPit.units[0];

  const handlePitChange = (pitId: string) => {
    setActivePitId(pitId);
    setPitScope(pitId as any);
    const targetPit = pits[pitId];
    if (targetPit && targetPit.units.length > 0) {
      setSelectedUnitId(targetPit.units[0].id);
    }
  };

  const handleRadioCall = () => {
    setDispatchAlert(
      `VHF Radio link opened on ${currentUnit.vhfChannel}. Operator ${currentUnit.operator} acknowledged.`
    );
    setTimeout(() => setDispatchAlert(null), 4000);
  };

  const handleReroute = () => {
    setDispatchAlert(
      `Reroute instruction issued for ${currentUnit.id} to transition to lower-stress Bench.`
    );
    setTimeout(() => setDispatchAlert(null), 4500);
  };

  const unitTone =
    currentUnit.status === "critical"
      ? "critical"
      : currentUnit.status === "warning"
        ? "warning"
        : "nominal";

  return (
    <div className="pb-8">
      <HairlineGrid className="xl:grid-cols-12">
        {/* 1. Geotechnical Pit Header */}
        <PageHeaderCard
          eyebrow={
            <>
              <span>Geotechnical Spatial Telemetry</span>
              <span>&bull;</span>
              <span className="font-mono">{currentPit.code}</span>
            </>
          }
          title={
            <span className="inline-flex items-center gap-2">
              <Compass className="size-4 text-muted-foreground" />
              {currentPit.name}
            </span>
          }
          description={currentPit.description}
          actions={
            <>
              <SegmentedTabs
                value={activePitId}
                onChange={handlePitChange}
                items={Object.values(pits).map((p) => ({
                  value: p.id,
                  label: p.code.replace("PIL-", ""),
                }))}
              />
              <StatusBadge tone="nominal" dot pulse className="h-7 px-2.5 text-xs">
                RTK Lock: &plusmn;2.4cm Fix
              </StatusBadge>
            </>
          }
        />

        {/* Dispatch Action Notification Banner */}
        {dispatchAlert && (
          <DashboardCard className="col-span-full py-3">
            <CardContent className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-foreground">
                <Radio className="size-4 shrink-0 text-emerald-500 animate-pulse" />
                <span className="font-medium">{dispatchAlert}</span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setDispatchAlert(null)}
                aria-label="Dismiss dispatch alert"
              >
                <X />
              </Button>
            </CardContent>
          </DashboardCard>
        )}

        {/* 2. Map Filter Layers Toolbar */}
        <DashboardCard className="col-span-full py-3">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 pr-1 text-muted-foreground">
                <Layers className="size-3.5" />
                <span className="font-medium text-foreground">
                  Map Layers:
                </span>
              </div>

              <Button
                type="button"
                size="sm"
                variant={layerContours ? "default" : "outline"}
                onClick={() => setLayerContours(!layerContours)}
                className="cursor-pointer"
              >
                <Mountain className="size-3.5" />
                <span>Bench Contours ({currentPit.elevationDatum})</span>
              </Button>

              <Button
                type="button"
                size="sm"
                variant={layerCavitation ? "destructive" : "outline"}
                onClick={() => setLayerCavitation(!layerCavitation)}
                className="cursor-pointer"
              >
                <AlertTriangle className="size-3.5" />
                <span>Hard Stratum Stress Radar</span>
              </Button>
            </div>

            {/* Semantic Legend */}
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-rose-500" />
                <span>Critical Stress (&gt;90)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-amber-500" />
                <span>Elevated Load</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span>Nominal</span>
              </div>
            </div>
          </CardContent>
        </DashboardCard>

        {/* 3. Left (8 Cols): Topographical Pit Map SVG (Theme Adaptive) */}
        <DashboardCard
          className="relative flex flex-col justify-center gap-0 bg-muted p-0 xl:col-span-8"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        >
          {/* Coordinate Watermark */}
          <div className="absolute top-3.5 left-3.5 z-10 flex items-center gap-1.5 rounded-md border bg-background/90 px-2.5 py-1 text-xs text-foreground backdrop-blur-xs">
            <MapPin className="size-3.5 text-muted-foreground" />
            <span className="font-medium">
              {currentPit.name.split("—")[0]} Center ({currentPit.coords})
            </span>
          </div>

          {/* SVG Map Canvas */}
          <svg
            viewBox="0 0 1000 680"
            className="h-auto w-full flex-1 select-none"
            role="group"
            aria-label={`Topographical map of ${currentPit.name}`}
          >
            <defs>
              <radialGradient id="stressHeatmap" cx="44%" cy="58%" r="35%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.24" />
                <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </radialGradient>
            </defs>

            {/* Transparent canvas over unified pit grid card surface */}
            <rect width="1000" height="680" fill="transparent" />

            {/* Hard Rock Stress Overlay Layer */}
            {layerCavitation && (
              <circle cx="440" cy="390" r="160" fill="url(#stressHeatmap)" />
            )}

            {/* Elevation Contours Layer */}
            {layerContours && (
              <g
                stroke="var(--muted-foreground)"
                strokeOpacity="0.35"
                fill="none"
                strokeWidth="1.2"
              >
                <path d="M 50,220 C 180,90 820,90 950,220 C 990,360 920,580 800,640 C 600,680 280,680 120,620 C 20,530 10,320 50,220 Z" />
                <text
                  x="70"
                  y="240"
                  fill="var(--muted-foreground)"
                  stroke="none"
                  fontSize="10"
                  fontWeight="600"
                >
                  -60m RL Outer Rim
                </text>

                <path d="M 160,260 C 280,180 720,180 840,260 C 880,380 820,520 720,570 C 560,600 320,600 210,540 C 130,470 120,340 160,260 Z" />
                <text
                  x="180"
                  y="280"
                  fill="var(--muted-foreground)"
                  stroke="none"
                  fontSize="10"
                  fontWeight="600"
                >
                  -100m RL Intermediate
                </text>

                <path
                  d="M 280,310 C 380,240 620,240 720,310 C 760,400 700,480 620,510 C 490,530 360,530 300,480 C 250,420 250,360 280,310 Z"
                  stroke="var(--muted-foreground)"
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                />
                <text
                  x="300"
                  y="330"
                  fill="var(--foreground)"
                  fillOpacity="0.7"
                  stroke="none"
                  fontSize="10"
                  fontWeight="600"
                >
                  {currentPit.elevationDatum}
                </text>
              </g>
            )}

            {/* Haul Roads Layer */}
            <path
              d="M 120,620 Q 300,500 500,430 T 800,280"
              fill="none"
              stroke="var(--background)"
              strokeOpacity="0.85"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M 120,620 Q 300,500 500,430 T 800,280"
              fill="none"
              stroke="var(--muted-foreground)"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="6 6"
            />

            {/* Machine Markers for CURRENT PIT ONLY */}
            {currentPit.units.map((unit) => {
              const isSelected = unit.id === currentUnit.id;
              const cx = unit.x;
              const cy = unit.y;

              const color =
                unit.status === "critical"
                  ? "#EF4444"
                  : unit.status === "warning"
                    ? "#F59E0B"
                    : "#10B981";

              return (
                <g
                  key={unit.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select excavator ${unit.id} — ${unit.model} (${unit.badge})`}
                  onClick={() => setSelectedUnitId(unit.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedUnitId(unit.id);
                    }
                  }}
                  className="group cursor-pointer outline-none select-none"
                >
                  {/* Invisible enlarged hit area */}
                  <circle cx={cx} cy={cy + 10} r="32" fill="transparent" />

                  {/* Hover ring highlight */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 20 : 16}
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    className="opacity-0 transition-opacity duration-150 group-hover:opacity-60"
                  />
                  {unit.status === "critical" && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="24"
                      fill={color}
                      opacity="0.2"
                      className="animate-ping"
                    />
                  )}

                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 16 : 13}
                    fill={color}
                    stroke="var(--background)"
                    strokeWidth="3"
                  />

                  {isSelected && (
                    <>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="22"
                        fill="none"
                        stroke={color}
                        strokeWidth="2"
                        opacity="0.8"
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r="28"
                        fill="none"
                        stroke={color}
                        strokeWidth="1"
                        strokeDasharray="3 3"
                        opacity="0.6"
                      />
                    </>
                  )}

                  <text
                    x={cx}
                    y={cy + 3.5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {unit.id.replace("EX-", "")}
                  </text>

                  <g transform={`translate(${cx}, ${cy + 22})`}>
                    <rect
                      x="-24"
                      y="0"
                      width="48"
                      height="16"
                      rx="4"
                      fill={
                        isSelected ? "var(--foreground)" : "var(--background)"
                      }
                      stroke={
                        isSelected ? "var(--foreground)" : "var(--border)"
                      }
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="11.5"
                      textAnchor="middle"
                      fill={
                        isSelected ? "var(--background)" : "var(--foreground)"
                      }
                      fontSize="9.5"
                      fontWeight="600"
                    >
                      {unit.id}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>

          {/* Map Scale and Compass */}
          <div className="absolute right-3.5 bottom-3.5 left-3.5 z-10 flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2 rounded-md border bg-background/90 px-2.5 py-1 text-foreground backdrop-blur-xs">
              <span className="font-mono text-[10px] font-medium">SCALE</span>
              <div className="h-0.5 w-16 bg-foreground/60" />
              <span className="font-mono text-[11px]">100m</span>
            </div>
            <div className="rounded-md border bg-background/90 px-2.5 py-1 text-foreground backdrop-blur-xs">
              Pit Heading:{" "}
              <strong className="font-mono font-medium">
                {currentPit.heading}
              </strong>
            </div>
          </div>
        </DashboardCard>

        {/* 4. Right (4 Cols): Spatial & Dispatch Context Inspector */}
        <div className="grid grid-cols-1 gap-px bg-border xl:col-span-4">
          {/* Identity & CMSI */}
          <DashboardCard className="py-4">
            <CardContent className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-mono text-base font-semibold text-foreground">
                    {currentUnit.id}
                  </h3>
                  <StatusBadge tone={unitTone} className="text-[10px]">
                    {currentUnit.badge}
                  </StatusBadge>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {currentUnit.model} &bull; Sn: {currentUnit.sn}
                </div>
              </div>

              <div className="shrink-0 text-right">
                <div className="font-mono text-[10px] text-muted-foreground uppercase">
                  Stress Index
                </div>
                <div
                  className={cn(
                    "font-mono text-2xl font-semibold tabular-nums",
                    currentUnit.cmsi >= 90
                      ? "text-rose-600 dark:text-rose-400"
                      : currentUnit.cmsi >= 70
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-emerald-600 dark:text-emerald-400"
                  )}
                >
                  {currentUnit.cmsi}
                  <span className="ml-1 font-sans text-[11px] font-normal text-muted-foreground">
                    CMSI
                  </span>
                </div>
              </div>
            </CardContent>
          </DashboardCard>

          {/* Anomaly / Status Alert */}
          <DashboardCard className="py-4">
            <CardContent>
              <div
                className={cn(
                  "flex items-start gap-2.5 border p-3 text-xs",
                  unitTone === "critical"
                    ? "border-rose-500/25 bg-rose-500/5"
                    : unitTone === "warning"
                      ? "border-amber-500/25 bg-amber-500/5"
                      : "border-emerald-500/25 bg-emerald-500/5"
                )}
              >
                <ShieldAlert
                  className={cn(
                    "mt-0.5 size-4 shrink-0",
                    unitTone === "critical"
                      ? "text-rose-600 dark:text-rose-400"
                      : unitTone === "warning"
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-emerald-600 dark:text-emerald-400"
                  )}
                />
                <div>
                  <div className="font-medium text-foreground">
                    {currentUnit.title}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                    {currentUnit.detail}
                  </div>
                </div>
              </div>
            </CardContent>
          </DashboardCard>

          {/* Geotechnical Pit Environment */}
          <DashboardCard className="gap-0">
            <CardHeader className="border-b py-3">
              <CardTitle className="flex items-center gap-1.5 text-xs font-medium">
                <Mountain className="size-3.5 text-muted-foreground" />
                <span>Geotechnical Pit Environment</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-2 gap-px bg-border text-[11px]">
                <div className="bg-background p-3">
                  <span className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Active Bench &amp; RL
                  </span>
                  <span className="mt-0.5 block font-medium text-foreground">
                    {currentUnit.site}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {currentUnit.elevation}
                  </span>
                </div>
                <div className="bg-background p-3">
                  <span className="block font-mono text-[10px] text-muted-foreground uppercase">
                    Rock Stratum
                  </span>
                  <span className="mt-0.5 block font-medium text-foreground">
                    {currentUnit.rock}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {currentUnit.rockRisk}
                  </span>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-2 bg-background p-3">
                  <div>
                    <span className="block font-mono text-[10px] text-muted-foreground uppercase">
                      Slope Stability (Factor of Safety)
                    </span>
                    <span className="mt-0.5 block font-medium text-foreground">
                      {currentUnit.slopeFos}
                    </span>
                  </div>
                  <StatusBadge tone="nominal" className="font-mono text-[10px]">
                    PASS
                  </StatusBadge>
                </div>
              </div>
            </CardContent>
          </DashboardCard>

          {/* Cabin Operator & Hauler Dispatch */}
          <DashboardCard className="gap-0">
            <CardHeader className="border-b py-3">
              <CardTitle className="flex items-center gap-1.5 text-xs font-medium">
                <Truck className="size-3.5 text-muted-foreground" />
                <span>Cabin &amp; Hauler Fleet Dispatch</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <div className="divide-y divide-border text-[11px]">
                <div className="flex items-center justify-between gap-2 px-4 py-2.5">
                  <span className="text-muted-foreground">Operator On-Duty</span>
                  <span className="text-right font-medium text-foreground">
                    {currentUnit.operator} ({currentUnit.shift})
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 px-4 py-2.5">
                  <span className="text-muted-foreground">Fleet Comms VHF</span>
                  <span className="font-mono font-medium text-foreground">
                    {currentUnit.vhfChannel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 px-4 py-2.5">
                  <span className="text-muted-foreground">
                    Paired Haul Truck
                  </span>
                  <span className="text-right font-medium text-foreground">
                    {currentUnit.pairedTruck} &bull; {currentUnit.cycleProgress}
                  </span>
                </div>
              </div>
            </CardContent>
          </DashboardCard>

          {/* Dispatcher Operational Actions */}
          <DashboardCard className="gap-3 py-4">
            <CardHeader className="py-0">
              <CardDescription className="font-mono text-[10px] uppercase">
                Dispatcher Operational Actions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRadioCall}
                  className="cursor-pointer"
                >
                  <PhoneCall className="size-3.5" />
                  Call VHF Cab
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleReroute}
                  className="cursor-pointer"
                >
                  <Navigation className="size-3.5" />
                  Reroute Bench
                </Button>
              </div>

              <Button asChild size="sm" className="w-full">
                <Link href={`/diagnostics?unit=${currentUnit.id}`}>
                  <Activity className="size-3.5" />
                  <span>Investigate Sensor Forensics (FFT)</span>
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </Button>
            </CardContent>
          </DashboardCard>
        </div>
      </HairlineGrid>
    </div>
  );
}
