import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

/**
 * Auto-enroll a new student in available classes
 * Called after student registration
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { studentId } = await request.json();

    if (!studentId) {
      return NextResponse.json(
        { error: "Missing studentId" },
        { status: 400 }
      );
    }

    // 1. Get all available classes (limit to 2 for new students)
    const { data: availableClasses, error: classError } = await supabase
      .from("classes")
      .select("id")
      .limit(2);

    if (classError) {
      console.error("Error fetching classes:", classError);
      return NextResponse.json(
        { error: "Failed to fetch classes" },
        { status: 500 }
      );
    }

    if (!availableClasses || availableClasses.length === 0) {
      // No classes to enroll in - this is fine for new systems
      return NextResponse.json({
        success: true,
        enrollmentsCreated: 0,
        message: "No classes available to enroll in yet",
      });
    }

    // 2. Create enrollments for available classes
    const enrollmentData = availableClasses.map((cls) => ({
      class_id: cls.id,
      student_id: studentId,
    }));

    const { data: enrollments, error: enrollmentError } = await supabase
      .from("enrollments")
      .insert(enrollmentData)
      .select();

    if (enrollmentError) {
      // Might fail if already enrolled, which is fine
      console.warn("Enrollment warning:", enrollmentError.message);
      return NextResponse.json({
        success: true,
        enrollmentsCreated: 0,
        message: "Already enrolled or enrollment skipped",
      });
    }

    return NextResponse.json({
      success: true,
      enrollmentsCreated: enrollments?.length || 0,
      message: `Successfully enrolled in ${enrollments?.length || 0} class(es)`,
    });
  } catch (error) {
    console.error("Auto-enroll error:", error);
    // Don't fail signup if auto-enroll fails
    return NextResponse.json({
      success: true,
      enrollmentsCreated: 0,
      message: "Auto-enroll skipped (no impact on registration)",
    });
  }
}
