-- =========================================================================
-- TERRACORTEX NEURO-SYMBOLIC CSP MIGRATION (PHASE 4)
-- Idempotent PostgreSQL / Supabase Migration
-- Extends sap_inventory (fitment, tier, dtc_code, substitute_sap_code),
-- adds mobile_workshop_rigs, and adds agent_verification_traces.
-- Safe to run on top of frontend/supabase_schema.sql.
-- =========================================================================

-- 1. Extend sap_inventory with Neuro-Symbolic CSP fitment & substitution fields
ALTER TABLE sap_inventory ADD COLUMN IF NOT EXISTS dtc_code TEXT DEFAULT '';
ALTER TABLE sap_inventory ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'PRIMARY';
ALTER TABLE sap_inventory ADD COLUMN IF NOT EXISTS compatible_models TEXT[] DEFAULT ARRAY['UNIVERSAL'];
ALTER TABLE sap_inventory ADD COLUMN IF NOT EXISTS substitute_sap_code TEXT DEFAULT '';
ALTER TABLE sap_inventory ADD COLUMN IF NOT EXISTS vendor_lead_time TEXT DEFAULT '24h Domestic';

-- Sync full 22-SKU catalog matching terracortex-langgraph-agent/app/catalog.py
INSERT INTO sap_inventory (
  sap_code, name, fitment, location, on_hand, min_required, unit_cost, status,
  dtc_code, tier, compatible_models, substitute_sap_code, vendor_lead_time
)
VALUES
  ('SAP-PARK-902-KIT', 'Parker Spool Valve Seal Kit #PS-902', 'XCMG XE4000 Mining Shovel', 'Warehouse Bay 03 (Bin B-04)', 4, 2, '$1,850', 'In Stock - Ready', 'SPN 520204 / FMI 14', 'PRIMARY', ARRAY['XCMG XE4000'], 'SAP-REX-902-EQUIV', '24h Domestic'),
  ('SAP-REX-902-EQUIV', 'Rexroth Spool Seal Equivalent #RS-902', 'XCMG XE4000 / XE7000 Control Block', 'Warehouse Bay 03 (Bin B-06)', 2, 1, '$1,920', 'In Stock - Substitute Ready', 'SPN 520204 / FMI 14', 'OEM_SUBSTITUTE', ARRAY['XCMG XE4000', 'XCMG XE7000'], 'SAP-PARK-902-KIT', '24h Domestic'),
  ('SAP-PARK-902-XE7000', 'Parker Spool Seal Kit Heavy #PS-902-7K', 'XCMG XE7000 Mining Excavator', 'Warehouse Bay 03 (Bin B-09)', 3, 1, '$2,400', 'In Stock - Ready', 'SPN 520204 / FMI 14', 'PRIMARY', ARRAY['XCMG XE7000'], 'SAP-REX-902-EQUIV', '24h Domestic'),
  ('SAP-VLV-RELIEF-400', 'Main Relief Valve Cartridge 350-Bar', 'XCMG XE4000 / XE2000 Powerpack Manifold', 'Warehouse Bay 01 (Bin A-12)', 2, 1, '$4,120', 'In Stock - Ready', 'SPN 520210 / FMI 08', 'PRIMARY', ARRAY['XCMG XE4000', 'XCMG XE2000'], 'SAP-VLV-RELIEF-HP', '48h Express'),
  ('SAP-VLV-RELIEF-HP', 'High-Pressure Relief Valve 380-Bar Cartridge', 'Universal XCMG Heavy Shovels', 'Warehouse Bay 01 (Bin A-14)', 2, 1, '$4,450', 'In Stock - Substitute Ready', 'SPN 520210 / FMI 08', 'OEM_SUBSTITUTE', ARRAY['UNIVERSAL'], 'SAP-VLV-RELIEF-400', '48h Express'),
  ('SAP-VLV-RELIEF-1250', 'Relief Valve Cartridge Medium #RV-1250', 'XCMG XE1250 Mining Excavator', 'Warehouse Bay 01 (Bin A-19)', 4, 1, '$3,100', 'In Stock - Ready', 'SPN 520210 / FMI 08', 'PRIMARY', ARRAY['XCMG XE1250'], 'SAP-VLV-RELIEF-HP', '24h Domestic'),
  ('SAP-PUMP-ROT-700', 'Kawasaki K3V180 Cylinder Block & Piston Set', 'XCMG XE700D Heavy Excavator', 'Warehouse Bay 04 (Heavy Rack 02)', 0, 1, '$12,800', 'Stock Shortage - Expedited PO Required', 'SPN 520150 / FMI 00', 'PRIMARY', ARRAY['XCMG XE700D'], '', '4-6 Hours Air Freight'),
  ('SAP-PUMP-ROT-4000', 'Main Axial Piston Pump Rotating Group #K5V', 'XCMG XE4000 Mining Shovel', 'Warehouse Bay 04 (Heavy Rack 05)', 2, 1, '$18,500', 'In Stock - Ready', 'SPN 520150 / FMI 00', 'PRIMARY', ARRAY['XCMG XE4000'], 'SAP-PUMP-REX-4000', '24h Air Freight'),
  ('SAP-PUMP-REX-4000', 'Rexroth A11VO Rotating Group OEM Substitute', 'XCMG XE4000 Mining Shovel', 'Warehouse Bay 04 (Heavy Rack 06)', 1, 1, '$19,100', 'In Stock - Substitute Ready', 'SPN 520150 / FMI 00', 'OEM_SUBSTITUTE', ARRAY['XCMG XE4000'], 'SAP-PUMP-ROT-4000', '24h Air Freight'),
  ('SAP-PARK-W200-HP', 'Parker Boom Wiper & Piston Pack #W-200', 'XCMG XE2000 / XE4000 Boom Cylinder', 'Warehouse Bay 01 (Bin C-14)', 0, 2, '$1,120', 'Stock Shortage - Use Substitute', 'SPN 520144 / FMI 07', 'PRIMARY', ARRAY['XCMG XE2000', 'XCMG XE4000'], 'SAP-CAT-W200-EQUIV', 'PO In Transit (ETA 8h)'),
  ('SAP-CAT-W200-EQUIV', 'Hallite 755 Heavy Boom Cylinder Packing Set', 'XCMG XE2000 / XE4000 Equivalent', 'Warehouse Bay 01 (Bin C-16)', 3, 1, '$1,280', 'In Stock - Substitute Ready', 'SPN 520144 / FMI 07', 'OEM_SUBSTITUTE', ARRAY['XCMG XE2000', 'XCMG XE4000'], 'SAP-PARK-W200-HP', 'Immediate (On Shelf)'),
  ('SAP-CYL-7000-PACK', 'Boom Cylinder Heavy Seal Kit #XE7K', 'XCMG XE7000 Boom Cylinder', 'Warehouse Bay 01 (Bin C-22)', 4, 1, '$2,150', 'In Stock - Ready', 'SPN 520144 / FMI 07', 'OEM_SUBSTITUTE', ARRAY['XCMG XE7000'], '', '24h Regional'),
  ('SAP-RAD-CORE-1250', 'Hydraulic Oil Cooler Core Radiator #RAD-1250', 'XCMG XE1250 / XE4000 Mining Excavator', 'Warehouse Yard Staging (Pallet 04)', 2, 1, '$6,200', 'In Stock - Ready', 'SPN 520301 / FMI 16', 'PRIMARY', ARRAY['XCMG XE1250', 'XCMG XE4000'], 'SAP-RAD-CORE-EQUIV', '48h Regional'),
  ('SAP-RAD-CORE-EQUIV', 'Modine Heavy Oil Cooler Core Equivalent #MOD-1250', 'Universal Mining Fleet XCMG', 'Warehouse Yard Staging (Pallet 07)', 2, 1, '$6,450', 'In Stock - Substitute Ready', 'SPN 520301 / FMI 16', 'OEM_SUBSTITUTE', ARRAY['UNIVERSAL'], 'SAP-RAD-CORE-1250', '48h Regional'),
  ('SAP-SLEW-PINION-700', 'Slew Pinion Drive Shaft 14-Tooth Heat-Treated', 'XCMG XE7000 / XE4000 Swing Reducer', 'Warehouse Bay 04 (Heavy Rack 08)', 2, 1, '$8,950', 'In Stock - Ready', 'SPN 520198 / FMI 02', 'PRIMARY', ARRAY['XCMG XE7000', 'XCMG XE4000'], 'SAP-SLEW-PINION-EQUIV', '72h Heavy Courier'),
  ('SAP-SLEW-PINION-EQUIV', 'Bosch-Rexroth Slew Pinion Assembly #BR-14T', 'XCMG XE7000 / XE4000 Swing Reducer', 'Warehouse Bay 04 (Heavy Rack 10)', 1, 1, '$9,300', 'In Stock - Substitute Ready', 'SPN 520198 / FMI 02', 'OEM_SUBSTITUTE', ARRAY['XCMG XE7000', 'XCMG XE4000'], 'SAP-SLEW-PINION-700', '72h Heavy Courier'),
  ('SAP-LUBE-PURGE-08', 'Slew Bearing Grease Purge Pack #EP-2', 'Universal XCMG Slew Race', 'Warehouse Bay 02 (Bin A-09)', 12, 4, '$320', 'In Stock - Ready', 'SPN 520190 / FMI 01', 'PRIMARY', ARRAY['UNIVERSAL'], 'SAP-LUBE-MOBIL-EP2', 'Immediate (Bulk Store)'),
  ('SAP-LUBE-MOBIL-EP2', 'Mobilith SHC 460 Mining Synthetic Grease', 'Universal XCMG Slew Race', 'Warehouse Yard Staging (Lube Drum 01)', 8, 4, '$390', 'In Stock - Substitute Ready', 'SPN 520190 / FMI 01', 'OEM_SUBSTITUTE', ARRAY['UNIVERSAL'], 'SAP-LUBE-PURGE-08', 'Immediate (Bulk Store)'),
  ('SAP-FLT-HYD-440', 'High-Pressure Return Filter Element #FLT-440', 'Universal Mining Fleet XCMG', 'Warehouse Bay 02 (Bin B-18)', 18, 6, '$320', 'In Stock - Ready', 'SPN 520188 / FMI 18', 'PRIMARY', ARRAY['UNIVERSAL'], 'SAP-DON-HYD-440', 'Immediate (Consumable)'),
  ('SAP-DON-HYD-440', 'Donaldson Duramax Hydraulic Filter #P165705', 'Universal Mining Fleet XCMG', 'Warehouse Bay 02 (Bin B-20)', 10, 4, '$345', 'In Stock - Substitute Ready', 'SPN 520188 / FMI 18', 'OEM_SUBSTITUTE', ARRAY['UNIVERSAL'], 'SAP-FLT-HYD-440', 'Immediate (Consumable)')
ON CONFLICT (sap_code) DO UPDATE SET
  dtc_code = EXCLUDED.dtc_code,
  tier = EXCLUDED.tier,
  compatible_models = EXCLUDED.compatible_models,
  substitute_sap_code = EXCLUDED.substitute_sap_code,
  vendor_lead_time = EXCLUDED.vendor_lead_time,
  updated_at = NOW();

-- 2. Table: mobile_workshop_rigs (Specialties & Shift Availability for C_sched)
CREATE TABLE IF NOT EXISTS mobile_workshop_rigs (
  rig_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  specialties TEXT[] NOT NULL DEFAULT ARRAY['HEAVY_HYDRAULICS'],
  available_shifts TEXT[] NOT NULL DEFAULT ARRAY['IMMEDIATE', 'SHIFT_1200', 'SHIFT_1800', 'SHIFT_0600'],
  assigned_pit TEXT DEFAULT 'Workshop Staging Bay',
  status TEXT DEFAULT 'AVAILABLE',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO mobile_workshop_rigs (rig_id, display_name, specialties, available_shifts, assigned_pit, status)
VALUES
  ('RIG_ALPHA', 'Mobile Rig Alpha (Heavy Hydraulics)', ARRAY['HEAVY_HYDRAULICS'], ARRAY['IMMEDIATE', 'SHIFT_1200', 'SHIFT_1800', 'SHIFT_0600'], 'Workshop Staging Bay 1', 'AVAILABLE'),
  ('RIG_BETA', 'Mobile Rig Beta (Cooling & Hydraulics)', ARRAY['COOLING', 'HEAVY_HYDRAULICS'], ARRAY['IMMEDIATE', 'SHIFT_1200', 'SHIFT_1800', 'SHIFT_0600'], 'Workshop Staging Bay 2', 'AVAILABLE'),
  ('RIG_DELTA', 'Mobile Rig Delta (Slew & Mechanical)', ARRAY['SLEW_MECHANICAL', 'HEAVY_HYDRAULICS'], ARRAY['IMMEDIATE', 'SHIFT_1200', 'SHIFT_1800', 'SHIFT_0600'], 'Workshop Staging Bay 3', 'AVAILABLE')
ON CONFLICT (rig_id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  specialties = EXCLUDED.specialties,
  available_shifts = EXCLUDED.available_shifts,
  assigned_pit = EXCLUDED.assigned_pit,
  updated_at = NOW();

-- 3. Table: agent_verification_traces (Immutable Neuro-Symbolic Audit Log)
CREATE TABLE IF NOT EXISTS agent_verification_traces (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  unit_id TEXT NOT NULL,
  unit_model TEXT NOT NULL,
  ablation_mode TEXT NOT NULL DEFAULT 'proposed',
  perception_source TEXT NOT NULL DEFAULT 'legacy_scalar_adapter',
  telemetry_observation JSONB NOT NULL DEFAULT '{}'::jsonb,
  candidate_decision JSONB NOT NULL DEFAULT '{}'::jsonb,
  csp_satisfied BOOLEAN NOT NULL DEFAULT FALSE,
  violated_constraints JSONB NOT NULL DEFAULT '{}'::jsonb,
  reflexion_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  fail_safe_triggered BOOLEAN NOT NULL DEFAULT FALSE,
  llm_model TEXT,
  llm_call_count INT DEFAULT 0,
  latency_ms NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_traces_unit_created
  ON agent_verification_traces (unit_id, created_at DESC);

-- 4. Realtime & Public Dev Policy (matching existing supabase_schema.sql)
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE mobile_workshop_rigs;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE agent_verification_traces;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
END $$;

ALTER TABLE mobile_workshop_rigs DISABLE ROW LEVEL SECURITY;
ALTER TABLE agent_verification_traces DISABLE ROW LEVEL SECURITY;
