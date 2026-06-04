import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    const { classId, content } = body;

    if (!classId || content === undefined) {
      return NextResponse.json({ error: "Missing classId or content arguments." }, { status: 400 });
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
      return NextResponse.json({ error: "Only students are authorized to save study notes." }, { status: 403 });
    }

    // 3. Upsert note record
    const { data: upsertedNote, error } = await supabase
      .from("notes")
      .upsert(
        {
          class_id: classId,
          student_id: user.id,
          content: content,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "class_id,student_id" }
      )
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, note: upsertedNote });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
