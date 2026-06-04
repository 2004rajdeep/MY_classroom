import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

/**
 * Browse available classes (not yet enrolled)
 * Supports pagination
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get query parameters
    const page = parseInt(request.nextUrl.searchParams.get("page") || "0");
    const pageSize = 6;
    const offset = page * pageSize;

    // 1. Get all classes with teacher info
    const { data: allClasses, error: classError } = await supabase
      .from("classes")
      .select(`
        id,
        title,
        subject,
        description,
        teacher_id,
        profiles!classes_teacher_id_fkey (
          full_name
        )
      `)
      .order("created_at", { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (classError) {
      console.error("Error fetching classes:", classError);
      return NextResponse.json(
        { error: "Failed to fetch classes" },
        { status: 500 }
      );
    }

    // 2. Get student's enrollments
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("class_id")
      .eq("student_id", user.id);

    const enrolledClassIds = new Set((enrollments || []).map(e => e.class_id));

    // 3. Filter out enrolled classes
    const availableClasses = (allClasses || []).filter(
      cls => !enrolledClassIds.has(cls.id)
    );

    // 4. Get total count for pagination
    const { count: totalCount } = await supabase
      .from("classes")
      .select("id", { count: "exact", head: true });

    return NextResponse.json({
      success: true,
      classes: availableClasses,
      pagination: {
        page,
        pageSize,
        total: totalCount || 0,
        hasMore: (offset + pageSize) < (totalCount || 0),
      },
    });
  } catch (error) {
    console.error("Browse classes error:", error);
    return NextResponse.json(
      { error: "Failed to browse classes" },
      { status: 500 }
    );
  }
}
