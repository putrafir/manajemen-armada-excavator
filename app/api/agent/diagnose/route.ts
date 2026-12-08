import { NextResponse } from "next/server";

const LANGGRAPH_AGENT_URL = (
  process.env.LANGGRAPH_AGENT_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawId = String(body.unit_id || body.unitId || "EX-04");
    const unitId = rawId.replace(/^XCMG-/i, "").trim().toUpperCase();

    // 1. Fetch latest telemetry snapshot from local /api/telemetry if not passed explicitly
    let liveTelem: Record<string, any> | null = null;
    if (!body.telemetry_observation && !body.excavator_window) {
      try {
        const origin = new URL(req.url).origin;
        const telemRes = await fetch(`${origin}/api/telemetry`, {
          cache: "no-store",
          signal: AbortSignal.timeout(3000),
        });
        if (telemRes.ok) {
          const tData = await telemRes.json();
          liveTelem = tData?.units?.[unitId] || null;
        }
      } catch {
        // Proceed with request payload if telemetry endpoint is unavailable
      }
    }

    const mergedTelemetry: Record<string, any> = {
      ...(liveTelem
        ? {
            model: liveTelem.model,
            hydraulic_pressure_mpa: liveTelem.hydraulic_pressure_mpa,
            hydraulic_pressure_bar: liveTelem.hydraulic_pressure_bar,
            manifold_temp_c: liveTelem.manifold_temp_c,
            oil_temp_c: liveTelem.oil_temp_c,
            cavitation_freq_hz: liveTelem.cavitation_freq_hz,
            cavitation_energy_db: liveTelem.cavitation_energy_db,
            vibe_rms_g: liveTelem.vibe_rms_g,
            vibration_rms_ms2: liveTelem.vibration_rms_ms2,
            expected_strata: liveTelem.expected_strata,
            alpha_t: liveTelem.alpha_t,
            dtc_code: liveTelem.dtc_code,
          }
        : {}),
      ...(body.telemetry || {}),
    };

    // Strip undefined keys so perception_bridge receives clean telemetry
    const cleanTelemetry = Object.fromEntries(
      Object.entries(mergedTelemetry).filter(([, v]) => v !== undefined)
    );

    // 2. Always forward ALL scenarios (Nominal, Hard Rock Confounder, Fault)
    //    directly to the Python Neuro-Symbolic LangGraph CSP Engine — zero hardcoded bypass.
    const agentPayload: Record<string, any> = {
      unit_id: unitId,
      telemetry: Object.keys(cleanTelemetry).length > 0 ? cleanTelemetry : undefined,
      unit_model: body.unit_model || liveTelem?.model,
      telemetry_observation: body.telemetry_observation,
      excavator_window: body.excavator_window,
      hydraulic_window: body.hydraulic_window,
      ablation_mode: body.ablation_mode || "proposed",
      max_iterations: body.max_iterations || 3,
      allow_offline_fallback: Boolean(body.allow_offline_fallback),
    };

    let pyRes: Response;
    try {
      pyRes = await fetch(`${LANGGRAPH_AGENT_URL}/api/agent/diagnose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(agentPayload),
        signal: AbortSignal.timeout(60000),
      });
    } catch (connErr: any) {
      return NextResponse.json(
        {
          success: false,
          unit_id: unitId,
          agent_offline: true,
          error: `TerraCortex Neuro-Symbolic Agent is unreachable at ${LANGGRAPH_AGENT_URL}. Start terracortex-langgraph-agent (uvicorn app.server:app --port 8000).`,
          detail: connErr?.message || String(connErr),
        },
        { status: 503 }
      );
    }

    const data = await pyRes.json();
    if (!pyRes.ok) {
      return NextResponse.json(
        {
          success: false,
          unit_id: unitId,
          error: data?.detail || data?.error || "Neuro-Symbolic Agent returned an error",
        },
        { status: pyRes.status }
      );
    }

    const woDraft = data.work_order_draft || data.work_order || {};
    const diagData = data.diagnosis_findings || data.diagnosis || {};

    return NextResponse.json({
      ...data,
      source: "python_neuro_symbolic_langgraph",
      work_order: {
        ...woDraft,
        shift_window:
          woDraft.shift_window ||
          diagData.shift_window ||
          "Continuous Operation",
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Invalid diagnostic request" },
      { status: 500 }
    );
  }
}
