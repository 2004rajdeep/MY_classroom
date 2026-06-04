import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const classId = searchParams.get("classId");

    if (!sessionId || !classId) {
      return NextResponse.json({ error: "Missing sessionId or classId query." }, { status: 400 });
    }

    // 1. Resolve and verify user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    // 2. Load profile and verify class membership
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: "Profile not found." }, { status: 403 });
    }

    if (profile.role === "student") {
      // Check enrollment
      const { data: enroll } = await supabase
        .from("enrollments")
        .select("id")
        .eq("class_id", classId)
        .eq("student_id", user.id)
        .single();
      
      if (!enroll) {
        return NextResponse.json({ error: "Access denied: Not enrolled in class." }, { status: 403 });
      }
    } else {
      // Check ownership
      const { data: course } = await supabase
        .from("classes")
        .select("id")
        .eq("id", classId)
        .eq("teacher_id", user.id)
        .single();

      if (!course) {
        return NextResponse.json({ error: "Access denied: You do not teach this class." }, { status: 403 });
      }
    }

    // 3. Select messages
    const { data: messages, error } = await supabase
      .from("messages")
      .select(`
        id,
        message_text,
        created_at,
        sender_id,
        profiles!messages_sender_id_fkey (
          full_name,
          role
        )
      `)
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    return NextResponse.json({ messages: messages || [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    const { sessionId, classId, messageText } = body;

    if (!sessionId || !classId || !messageText) {
      return NextResponse.json({ error: "Missing required arguments in request body." }, { status: 400 });
    }

    // 1. Resolve and verify user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    // 2. Verify class access
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: "Profile not found." }, { status: 403 });
    }

    if (profile.role === "student") {
      const { data: enroll } = await supabase
        .from("enrollments")
        .select("id")
        .eq("class_id", classId)
        .eq("student_id", user.id)
        .single();

      if (!enroll) {
        return NextResponse.json({ error: "Access denied: Not enrolled in class." }, { status: 403 });
      }
    } else {
      const { data: course } = await supabase
        .from("classes")
        .select("id")
        .eq("id", classId)
        .eq("teacher_id", user.id)
        .single();

      if (!course) {
        return NextResponse.json({ error: "Access denied: You do not teach this class." }, { status: 403 });
      }
    }

    // 3. Insert message
    const { data: insertedMsg, error } = await supabase
      .from("messages")
      .insert({
        session_id: sessionId,
        class_id: classId,
        sender_id: user.id,
        message_text: messageText,
      })
      .select(`
        id,
        message_text,
        created_at,
        sender_id,
        profiles!messages_sender_id_fkey (
          full_name,
          role
        )
      `)
      .single();

    if (error) throw error;

    return NextResponse.json({ message: insertedMsg });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
