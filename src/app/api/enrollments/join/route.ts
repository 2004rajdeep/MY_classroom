import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

/**
 * Join a class - create enrollment for student
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { classId, studentId } = await request.json();

    if (!classId || !studentId) {
      return NextResponse.json(
        { error: "Missing classId or studentId" },
        { status: 400 }
      );
    }

    // 1. Check if already enrolled
    const { data: existing } = await supabase
      .from("enrollments")
      .select("id")
      .eq("class_id", classId)
      .eq("student_id", studentId)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "Already enrolled in this class" },
        { status: 409 }
      );
    }

    // 2. Create enrollment
    const { data: enrollment, error: enrollmentError } = await supabase
      .from("enrollments")
      .insert({
        class_id: classId,
        student_id: studentId,
      })
      .select()
      .single();

    if (enrollmentError) {
      console.error("Enrollment error:", enrollmentError);
      return NextResponse.json(
        { error: "Failed to join class" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      enrollment,
      message: "Successfully joined class",
    });
  } catch (error) {
    console.error("Join class error:", error);
    return NextResponse.json(
      { error: "Failed to join class" },
      { status: 500 }
    );
  }
}
