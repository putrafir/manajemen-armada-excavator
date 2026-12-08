import { NextResponse } from "next/server";

const LANGGRAPH_AGENT_URL = (
  process.env.LANGGRAPH_AGENT_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { unit_id, query, context } = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { success: false, error: "Field 'query' is required." },
        { status: 400 }
      );
    }

    let pyRes: Response;
    try {
      pyRes = await fetch(`${LANGGRAPH_AGENT_URL}/api/agent/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unit_id: unit_id || "EX-04",
          query,
          context,
        }),
        signal: AbortSignal.timeout(60000),
      });
    } catch (connErr: any) {
      return NextResponse.json(
        {
          success: false,
          unit_id: unit_id || "EX-04",
          agent_offline: true,
          error: `TerraCortex Copilot Agent is unreachable at ${LANGGRAPH_AGENT_URL}. Start terracortex-langgraph-agent on port 8000.`,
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
          error: data?.detail || data?.error || "Copilot chat request failed",
        },
        { status: pyRes.status }
      );
    }

    return NextResponse.json({
      ...data,
      source: "python_neuro_symbolic_langgraph",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Invalid chat request" },
      { status: 500 }
    );
  }
}
