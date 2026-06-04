import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get("classId");

    if (!classId) {
      return NextResponse.json({ error: "Missing classId query parameter." }, { status: 400 });
    }

    // 1. Resolve user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    // 2. Fetch active session
    const { data: sessions, error } = await supabase
      .from("sessions")
      .select("id, started_at")
      .eq("class_id", classId)
      .eq("status", "live")
      .order("started_at", { ascending: false })
      .limit(1);

    if (error) throw error;

    if (sessions && sessions.length > 0) {
      return NextResponse.json({
        isLive: true,
        sessionId: sessions[0].id,
        startedAt: sessions[0].started_at,
      });
    }

    return NextResponse.json({ isLive: false });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
