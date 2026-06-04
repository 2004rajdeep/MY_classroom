import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    const { sessionId, classId } = body;

    if (!sessionId || !classId) {
      return NextResponse.json({ error: "Missing sessionId or classId." }, { status: 400 });
    }

    // 1. Resolve and verify user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    // 2. Validate role is student
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "student") {
      return NextResponse.json({ error: "Only students are authorized to mark attendance." }, { status: 403 });
    }

    // 3. Verify class enrollment
    const { data: enrollment } = await supabase
      .from("enrollments")
      .select("id")
      .eq("class_id", classId)
      .eq("student_id", user.id)
      .single();

    if (!enrollment) {
      return NextResponse.json({ error: "Access denied: Not enrolled in this class." }, { status: 403 });
    }

    // 4. Verify the session is still active/live
    const { data: session } = await supabase
      .from("sessions")
      .select("status")
      .eq("id", sessionId)
      .single();

    if (!session || session.status !== "live") {
      return NextResponse.json({ error: "Class session is no longer active. Attendance closed." }, { status: 400 });
    }

    // 5. Insert attendance row
    const { data: insertedAtt, error } = await supabase
      .from("attendance")
      .insert({
        session_id: sessionId,
        class_id: classId,
        student_id: user.id,
      })
      .select()
      .single();

    if (error) {
      // Handles duplicate attendance error
      if (error.code === "23505") {
        return NextResponse.json({ error: "You have already marked your attendance for this class." }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json({ success: true, attendance: insertedAtt });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
